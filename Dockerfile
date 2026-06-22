FROM apache/airflow:2.10.0

RUN pip install --no-cache-dir \
    "dbt-core==1.9.5" \
    "dbt-postgres==1.9.0" \
    pandas==2.2.3 \
    psycopg2-binary==2.9.10 \
    requests==2.32.3