{{
  config(materialized = 'table')
}}

SELECT
  ROW_NUMBER() OVER (ORDER BY unidade)  AS id_orgao,
  unidade                               AS nome_orgao
FROM (
  SELECT DISTINCT unidade
  FROM {{ ref('stg_compras_diretas') }}
  WHERE unidade IS NOT NULL
) t