{{
  config(materialized = 'table')
}}

SELECT
  ROW_NUMBER() OVER (ORDER BY modalidade)  AS id_modalidade,
  modalidade,
  -- Classifica em grupos para facilitar análise
  CASE
    WHEN modalidade ILIKE '%dispensa%pequena%'      THEN 'Dispensa - Pequenas Compras'
    WHEN modalidade ILIKE '%dispensa%especial%'     THEN 'Dispensa - Especial'
    WHEN modalidade ILIKE '%dispensa%'              THEN 'Dispensa'
    WHEN modalidade ILIKE '%inexigibilidade%'       THEN 'Inexigibilidade'
    WHEN modalidade ILIKE '%corona%'                THEN 'Emergencial - COVID-19'
    ELSE 'Outros'
  END AS grupo_modalidade
FROM (
  SELECT DISTINCT modalidade
  FROM {{ ref('stg_compras_diretas') }}
  WHERE modalidade IS NOT NULL
) t