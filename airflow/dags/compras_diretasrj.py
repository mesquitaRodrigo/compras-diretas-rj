"""
DAG: compras_diretas_rj
Pipeline completo:
  1. download_csv      → baixa o CSV do portal SIGA-RJ
  2. load_to_postgres  → carrega na tabela raw do postgres-dw
  3. dbt_run           → executa transformações dbt (staging + marts)
  4. dbt_test          → roda os testes de qualidade do dbt
"""

from datetime import datetime, timedelta

from airflow import DAG
from airflow.operators.python import PythonOperator
from airflow.operators.bash import BashOperator

# ── Configurações padrão ──────────────────────────────────────────────────────
default_args = {
    "owner": "rodrigo",
    "retries": 1,
    "retry_delay": timedelta(minutes=5),
    "email_on_failure": False,
}

CSV_URL      = "https://www.compras.rj.gov.br/siga/imagens/COMPRAS_DIRETAS.CSV"
RAW_PATH     = "/opt/data/raw/COMPRAS_DIRETAS.CSV"
DBT_DIR      = "/opt/dbt/compras_rj"
DBT_PROFILES = "/opt/dbt"

# ── Funções das tasks Python ──────────────────────────────────────────────────

def download_csv():
    """Baixa o CSV do portal SIGA-RJ e salva em /opt/data/raw/"""
    import requests
    import os

    os.makedirs("/opt/data/raw", exist_ok=True)

    print(f"Baixando CSV de {CSV_URL}...")
    response = requests.get(CSV_URL, timeout=120, stream=True)
    response.raise_for_status()

    with open(RAW_PATH, "wb") as f:
        for chunk in response.iter_content(chunk_size=8192):
            f.write(chunk)

    size_mb = os.path.getsize(RAW_PATH) / (1024 * 1024)
    print(f"Download concluído: {RAW_PATH} ({size_mb:.1f} MB)")


def load_to_postgres():
    """Lê o CSV e carrega na tabela raw compras_diretas no postgres-dw via psycopg2 COPY"""
    import pandas as pd
    import psycopg2
    import io

    print("Lendo CSV...")
    df = pd.read_csv(
        RAW_PATH,
        sep=";",
        encoding="latin-1",
        dtype=str,
    )
    df = df.drop(columns=["Unnamed: 19"], errors="ignore")

    # Normaliza nomes de colunas para SQL (remove espaços e caracteres especiais)
    df.columns = (
        df.columns
        .str.strip()
        .str.lower()
        .str.replace(" ", "_")
        .str.replace(r"[()/$.]", "", regex=True)
        .str.replace(r"_+", "_", regex=True)
        .str.strip("_")
    )

    print(f"Colunas: {list(df.columns)}")

    conn = psycopg2.connect(
        host="postgres-dw",
        port=5432,
        dbname="compras_dw",
        user="dw",
        password="dw",
    )
    cur = conn.cursor()

    # Recria a tabela
    cur.execute("DROP TABLE IF EXISTS public.compras_diretas CASCADE;")

    cols = ", ".join(f'"{c}" TEXT' for c in df.columns)
    cur.execute(f"CREATE TABLE public.compras_diretas ({cols});")

    # Carga via COPY CSV (lida com tabs e quebras de linha nos campos de texto)
    print(f"Carregando {len(df):,} linhas via COPY CSV...")
    buffer = io.StringIO()
    df.to_csv(buffer, index=False, header=False, sep=",", quoting=1)  # quoting=QUOTE_ALL
    buffer.seek(0)
    cols = ", ".join(f'"{c}"' for c in df.columns)
    cur.copy_expert(
        f"COPY public.compras_diretas ({cols}) FROM STDIN WITH (FORMAT CSV, QUOTE \'\"\')",
        buffer,
    )

    conn.commit()
    cur.close()
    conn.close()
    print("Carga concluída: public.compras_diretas")


# ── DAG ───────────────────────────────────────────────────────────────────────
with DAG(
    dag_id="compras_diretas_rj",
    description="Pipeline de Compras Diretas do Governo do Estado do RJ",
    default_args=default_args,
    start_date=datetime(2026, 1, 1),
    schedule_interval="0 6 * * 1",   # toda segunda-feira às 06h
    catchup=False,
    tags=["compras", "rj", "dbt", "siga"],
) as dag:

    t1_download = PythonOperator(
        task_id="download_csv",
        python_callable=download_csv,
    )

    t2_load = PythonOperator(
        task_id="load_to_postgres",
        python_callable=load_to_postgres,
    )

    t3_dbt_run = BashOperator(
        task_id="dbt_run",
        bash_command=(
            f"dbt run "
            f"--project-dir {DBT_DIR} "
            f"--profiles-dir {DBT_PROFILES} "
            f"--target dev"
        ),
    )

    t4_dbt_test = BashOperator(
        task_id="dbt_test",
        bash_command=(
            f"dbt test "
            f"--project-dir {DBT_DIR} "
            f"--profiles-dir {DBT_PROFILES} "
            f"--target dev"
        ),
    )

    # Dependências: download → carga → dbt run → dbt test
    t1_download >> t2_load >> t3_dbt_run >> t4_dbt_test