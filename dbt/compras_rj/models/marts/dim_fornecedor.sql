{{
  config(materialized = 'table')
}}

SELECT
  ROW_NUMBER() OVER (ORDER BY cnpj_cpf)  AS id_fornecedor,
  cnpj_cpf,
  fornecedor                              AS nome_fornecedor
FROM (
  SELECT DISTINCT
    cnpj_cpf,
    -- Em caso de mesmo CNPJ com nomes ligeiramente diferentes, pega o mais frequente
    MODE() WITHIN GROUP (ORDER BY fornecedor) AS fornecedor
  FROM {{ ref('stg_compras_diretas') }}
  WHERE cnpj_cpf IS NOT NULL
  GROUP BY cnpj_cpf
) t