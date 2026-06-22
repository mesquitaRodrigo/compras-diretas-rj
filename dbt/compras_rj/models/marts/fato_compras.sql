{{
  config(materialized = 'table')
}}

WITH stg AS (
  SELECT * FROM {{ ref('stg_compras_diretas') }}
),

-- Valor do processo é repetido para cada item do processo
-- Calculamos o valor por item para evitar dupla contagem
valor_por_processo AS (
  SELECT
    id_processo,
    COUNT(id_item)                    AS qtd_itens_processo,
    MAX(valor_processo)               AS valor_processo_total
  FROM stg
  WHERE id_item IS NOT NULL
  GROUP BY id_processo
)

SELECT
  -- Chaves
  stg.id_processo,
  stg.id_item,
  stg.codigo_processo,

  -- FKs para dimensões
  o.id_orgao,
  f.id_fornecedor,
  m.id_modalidade,
  r.id_regime,

  -- Datas
  stg.data_aprovacao,
  DATE_TRUNC('month', stg.data_aprovacao)  AS mes_aprovacao,
  DATE_TRUNC('year',  stg.data_aprovacao)  AS ano_aprovacao,

  -- Descrições do item
  stg.objeto,
  stg.item,
  stg.unidade_medida,

  -- Métricas do item
  stg.quantidade,
  stg.valor_unitario,
  ROUND(stg.quantidade * stg.valor_unitario, 2)  AS valor_item,

  -- Valor do processo (referência — não agregar sem GROUP BY id_processo)
  vpp.valor_processo_total,
  vpp.qtd_itens_processo,

  -- Atributos
  stg.tem_ped,
  stg.temporalidade_meses,
  stg.enquadramento_legal,
  stg.data_extracao

FROM stg
LEFT JOIN {{ ref('dim_orgao') }}       o  ON o.nome_orgao        = stg.unidade
LEFT JOIN {{ ref('dim_fornecedor') }}  f  ON f.cnpj_cpf          = stg.cnpj_cpf
LEFT JOIN {{ ref('dim_modalidade') }}  m  ON m.modalidade        = stg.modalidade
LEFT JOIN {{ ref('dim_regime') }}      r  ON r.regime            = stg.regime
LEFT JOIN valor_por_processo           vpp ON vpp.id_processo    = stg.id_processo

WHERE stg.id_item IS NOT NULL