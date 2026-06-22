{{
  config(
    materialized = 'view'
  )
}}

SELECT
  NULLIF(TRIM(id_processo), '')::int                    AS id_processo,
  processo                                              AS codigo_processo,
  NULLIF(TRIM(id_item), '')::int                        AS id_item,

  TRIM(unidade)                                         AS unidade,
  TRIM(fornecedor_vencedor)                             AS fornecedor,
  TRIM(cnpj_cpf)                                        AS cnpj_cpf,
  TRIM(afastamento)                                     AS modalidade,
  TRIM(regime)                                          AS regime,
  TRIM(enquadramento_legal)                             AS enquadramento_legal,

  TRIM(objeto)                                          AS objeto,
  TRIM(item)                                            AS item,
  TRIM(unidade_de_medida)                               AS unidade_medida,

  {{ parse_brl('valor_do_processo_r') }}                AS valor_processo,
  {{ parse_brl('vl_unitário_r') }}                      AS valor_unitario,

  NULLIF(REPLACE(TRIM(qtd), ',', '.'), '')::numeric     AS quantidade,

  (ped = 'Sim')                                         AS tem_ped,
  NULLIF(NULLIF(TRIM(temporalidade), '')::numeric, 0)::int AS temporalidade_meses,

  CASE WHEN TRIM(data_de_aprovação) = '' THEN NULL
       ELSE TO_DATE(data_de_aprovação, 'DD/MM/YYYY')
  END                                                   AS data_aprovacao,
  CASE WHEN TRIM(data_extracao) = '' THEN NULL
       ELSE TO_DATE(data_extracao, 'DD/MM/YYYY')
  END                                                   AS data_extracao

FROM {{ source('raw', 'compras_diretas') }}
