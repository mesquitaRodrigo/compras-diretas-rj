import { Router } from 'express';
import pool from '../db.js';

const router = Router();

// ── KPIs gerais ──────────────────────────────────────────────────────────────
router.get('/kpis', async (req, res) => {
  const { rows } = await pool.query(`
    SELECT
      COUNT(*)                          AS total_itens,
      COUNT(DISTINCT id_processo)       AS total_processos,
      ROUND(AVG(valor_processo_total))  AS ticket_medio,
      MIN(data_aprovacao)               AS data_min,
      MAX(data_aprovacao)               AS data_max,
      COUNT(DISTINCT id_orgao)          AS total_orgaos
    FROM public_marts.fato_compras
  `);
  res.json(rows[0]);
});

// ── Evolução mensal ───────────────────────────────────────────────────────────
router.get('/mensal', async (req, res) => {
  const meses = parseInt(req.query.meses) || 24;
  const { rows } = await pool.query(`
    SELECT
      TO_CHAR(mes_aprovacao, 'YYYY-MM')             AS mes,
      COUNT(DISTINCT id_processo)                   AS processos,
      ROUND(SUM(valor_processo_total)
        / NULLIF(COUNT(DISTINCT id_processo), 0))   AS valor_medio
    FROM public_marts.fato_compras
    WHERE mes_aprovacao >= DATE_TRUNC('month', NOW()) - ($1 || ' months')::interval
      AND mes_aprovacao IS NOT NULL
    GROUP BY mes_aprovacao
    ORDER BY mes_aprovacao
  `, [meses]);
  res.json(rows);
});

// ── Por modalidade ────────────────────────────────────────────────────────────
router.get('/modalidade', async (req, res) => {
  const { rows } = await pool.query(`
    SELECT
      m.modalidade,
      m.grupo_modalidade,
      COUNT(DISTINCT f.id_processo)                 AS processos,
      ROUND(SUM(f.valor_processo_total)
        / NULLIF(COUNT(DISTINCT f.id_processo), 0)) AS valor_medio
    FROM public_marts.fato_compras f
    JOIN public_marts.dim_modalidade m ON m.id_modalidade = f.id_modalidade
    GROUP BY m.modalidade, m.grupo_modalidade
    ORDER BY processos DESC
  `);
  res.json(rows);
});

// ── Por regime (lei) ──────────────────────────────────────────────────────────
router.get('/regime', async (req, res) => {
  const { rows } = await pool.query(`
    SELECT
      r.regime,
      r.ano_lei,
      COUNT(DISTINCT f.id_processo)                 AS processos,
      ROUND(SUM(f.valor_processo_total)
        / NULLIF(COUNT(DISTINCT f.id_processo), 0)) AS valor_medio
    FROM public_marts.fato_compras f
    JOIN public_marts.dim_regime r ON r.id_regime = f.id_regime
    GROUP BY r.regime, r.ano_lei
    ORDER BY processos DESC
  `);
  res.json(rows);
});

// ── Top órgãos ────────────────────────────────────────────────────────────────
router.get('/orgaos', async (req, res) => {
  const limite = parseInt(req.query.limite) || 10;
  const { rows } = await pool.query(`
    SELECT
      o.nome_orgao,
      COUNT(DISTINCT f.id_processo)                 AS processos,
      ROUND(SUM(f.valor_processo_total)
        / NULLIF(COUNT(DISTINCT f.id_processo), 0)) AS valor_medio
    FROM public_marts.fato_compras f
    JOIN public_marts.dim_orgao o ON o.id_orgao = f.id_orgao
    GROUP BY o.nome_orgao
    ORDER BY valor_medio DESC
    LIMIT $1
  `, [limite]);
  res.json(rows);
});

// ── Top fornecedores ──────────────────────────────────────────────────────────
router.get('/fornecedores', async (req, res) => {
  const limite = parseInt(req.query.limite) || 10;
  const { rows } = await pool.query(`
    SELECT
      f2.nome_fornecedor,
      f2.cnpj_cpf,
      COUNT(DISTINCT f.id_processo)                 AS processos,
      ROUND(SUM(f.valor_processo_total)
        / NULLIF(COUNT(DISTINCT f.id_processo), 0)) AS valor_medio
    FROM public_marts.fato_compras f
    JOIN public_marts.dim_fornecedor f2 ON f2.id_fornecedor = f.id_fornecedor
    GROUP BY f2.nome_fornecedor, f2.cnpj_cpf
    ORDER BY valor_medio DESC
    LIMIT $1
  `, [limite]);
  res.json(rows);
});

export default router;
