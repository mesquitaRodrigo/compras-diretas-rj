# Compras Diretas RJ — Pipeline de Dados & Dashboard

Pipeline de engenharia de dados end-to-end sobre as **Compras Diretas do Governo do Estado do Rio de Janeiro**, utilizando dados abertos do sistema [SIGA-RJ](https://www.compras.rj.gov.br).

---

## Arquitetura

```
Portal SIGA-RJ (CSV semanal)
        │
        ▼
┌───────────────────┐
│   Apache Airflow  │  Orquestração — DAG semanal (toda segunda, 06h)
│  ┌─────────────┐  │
│  │ download_csv│  │  GET https://www.compras.rj.gov.br/siga/imagens/COMPRAS_DIRETAS.CSV
│  │ load_to_pg  │  │  psycopg2 COPY → public.compras_diretas (119k+ linhas)
│  │ dbt_run     │  │  staging → marts
│  │ dbt_test    │  │  testes de qualidade
│  └─────────────┘  │
└───────────────────┘
        │
        ▼
┌───────────────────────────────────────────┐
│              PostgreSQL (DW)              │
│                                           │
│  public.compras_diretas       (raw)       │
│  public_staging.stg_compras   (view)      │
│  public_marts.dim_orgao                   │
│  public_marts.dim_fornecedor              │
│  public_marts.dim_modalidade              │
│  public_marts.dim_regime                  │
│  public_marts.fato_compras    (fato)      │
└───────────────────────────────────────────┘
        │
        ▼
┌─────────────────┐     ┌──────────────────┐
│  Express (API)  │────▶│  React Dashboard │
│  Node.js 20     │     │  Recharts        │
│  6 endpoints    │     │  localhost:5173  │
│  localhost:3001 │     └──────────────────┘
└─────────────────┘
```

---

## Stack

| Camada | Tecnologia |
|---|---|
| Orquestração | Apache Airflow 2.10 |
| Transformação | dbt-core 1.9.5 + dbt-postgres 1.9.0 |
| Banco de dados | PostgreSQL 15 |
| Containerização | Docker + Docker Compose |
| API | Node.js 20 + Express 5 |
| Frontend | React + Vite + Recharts |

---

## Dataset

- **Fonte:** [Portal de Dados Abertos do Estado do RJ](https://dadosabertos.rj.gov.br)
- **Sistema:** SIGA — Sistema Integrado de Gestão de Aquisições
- **Licença:** Open Data Commons PDDL (domínio público)
- **Atualização:** semanal
- **Volume:** ~120k linhas · 20 colunas

---

## Pré-requisitos

- Docker e Docker Compose
- Node.js 20+
- Git

---

## Como rodar

### 1. Clone o repositório

```bash
git clone https://github.com/seu-usuario/compras-diretas-rj.git
cd compras-diretas-rj
```

### 2. Sobe a infraestrutura (Airflow + Postgres)

```bash
docker compose up --build -d
```

Aguarda ~30 segundos e acessa o Airflow em `http://localhost:8080` (admin / admin).

### 3. Executa o pipeline

Na UI do Airflow, ative e acione a DAG `compras_diretas_rj`. As 4 tasks rodam em sequência:

```
download_csv → load_to_postgres → dbt_run → dbt_test
```

Duração estimada: 3–5 minutos.

### 4. Instala dependências do dashboard

```bash
cd dashboard/backend && npm install
cd ../frontend && npm install
```

### 5. Sobe o dashboard

```bash
cd ..
./start.sh
```

Acessa em `http://localhost:5173`.

---

## Estrutura do projeto

```
compras-diretas-rj/
├── docker-compose.yml
├── Dockerfile                    # Airflow + dbt
├── airflow/
│   └── dags/
│       └── compras_diretasrj.py  # DAG principal
├── dbt/
│   ├── profiles.yml
│   └── compras_rj/
│       ├── dbt_project.yml
│       ├── macros/
│       │   └── parse_brl.sql     # Limpeza de valores monetários BR
│       └── models/
│           ├── staging/
│           │   ├── sources.yml
│           │   └── stg_compras_diretas.sql
│           └── marts/
│               ├── dim_orgao.sql
│               ├── dim_fornecedor.sql
│               ├── dim_modalidade.sql
│               ├── dim_regime.sql
│               └── fato_compras.sql
└── dashboard/
    ├── start.sh                  # Sobe backend + frontend
    ├── backend/
    │   ├── index.js
    │   └── src/
    │       ├── db.js
    │       └── routes/compras.js
    └── frontend/
        └── src/
            ├── App.jsx
            ├── hooks/useApi.js
            └── components/
                ├── KpiCard.jsx
                ├── GraficoMensal.jsx
                ├── GraficoModalidadeRegime.jsx
                └── TabelasRanking.jsx
```

---

## Modelo dimensional

```
dim_orgao ──────┐
dim_fornecedor ─┤
dim_modalidade ─┼──▶ fato_compras
dim_regime ─────┘
```

A tabela fato está no nível de **item de processo**. O campo `valor_processo_total` representa o valor do processo inteiro — ao agregar, usar `SUM(...) / COUNT(DISTINCT id_processo)` para evitar dupla contagem.

---

## API endpoints

| Endpoint | Descrição |
|---|---|
| `GET /health` | Status da API |
| `GET /api/compras/kpis` | KPIs gerais |
| `GET /api/compras/mensal?meses=24` | Evolução mensal |
| `GET /api/compras/modalidade` | Por modalidade de dispensa |
| `GET /api/compras/regime` | Por lei de licitação |
| `GET /api/compras/orgaos?limite=10` | Top órgãos por valor |
| `GET /api/compras/fornecedores?limite=10` | Top fornecedores por valor |

---

## Insights dos dados

- **119.773 itens** em **53.181 processos** (média de 2,3 itens/processo)
- **Ticket médio** de R$ 705.067 por processo
- **86% dos processos** ainda usam a Lei 8.666/1993 (lei antiga), com crescimento da nova Lei 14.133/2021
- **Dispensa de Pequenas Compras** domina em volume (45% dos processos) mas com ticket médio baixo (R$ 30k)
- **Inexigibilidade** e **Dispensa Especial** concentram os maiores valores por processo
- Pico de R$ 32M de valor médio em **dezembro/2024** — concentração de gastos de fim de exercício

---

## Autor

Rodrigo — [GitHub](https://github.com/mesquitaRodrigo) · [LinkedIn](https://linkedin.com/in/rodrigo-mesquita)