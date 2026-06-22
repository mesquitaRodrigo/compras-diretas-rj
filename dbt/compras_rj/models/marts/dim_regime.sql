{{
  config(materialized = 'table')
}}

SELECT
  ROW_NUMBER() OVER (ORDER BY regime)  AS id_regime,
  regime,
  -- Extrai o ano da lei para facilitar análise de transição
  CASE
    WHEN regime ILIKE '%8.666%'   THEN 1993
    WHEN regime ILIKE '%13.303%'  THEN 2016
    WHEN regime ILIKE '%14.133%'  THEN 2021
    ELSE NULL
  END AS ano_lei
FROM (
  SELECT DISTINCT regime
  FROM {{ ref('stg_compras_diretas') }}
  WHERE regime IS NOT NULL
) t