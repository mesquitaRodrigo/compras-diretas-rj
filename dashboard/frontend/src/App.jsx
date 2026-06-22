import { useState } from 'react'
import { useApi } from './hooks/useApi'
import KpiCard from './components/KpiCard'
import GraficoMensal from './components/GraficoMensal'
import GraficoModalidadeRegime from './components/GraficoModalidadeRegime'
import TabelasRanking from './components/TabelasRanking'

const fmtNum  = v => Number(v).toLocaleString('pt-BR')
const fmtReal   = v => `R$ ${(Number(v) / 1e6).toFixed(1)}M`
const fmtTicket = v => `R$ ${Number(v).toLocaleString('pt-BR')}`
const fmtData = v => v ? new Date(v).toLocaleDateString('pt-BR') : '-'

export default function App() {
  const [meses, setMeses] = useState(24)
  const { data: kpis, loading } = useApi('/kpis')

  return (
    <div style={{ minHeight: '100vh', background: '#f4f6f9', fontFamily: 'Inter, system-ui, sans-serif' }}>

      {/* Header */}
      <div style={{ background: '#fff', borderBottom: '1px solid #eee', padding: '1rem 2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 500, color: '#1a1a1a' }}>
            Compras Diretas RJ
          </h1>
          <p style={{ margin: 0, fontSize: 12, color: '#aaa' }}>
            Governo do Estado do Rio de Janeiro · SIGA
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 12, color: '#888' }}>Período mensal:</span>
          {[12, 24, 36].map(m => (
            <button
              key={m}
              onClick={() => setMeses(m)}
              style={{
                padding: '4px 12px',
                borderRadius: 6,
                border: '1px solid',
                borderColor: meses === m ? '#378ADD' : '#ddd',
                background: meses === m ? '#378ADD' : '#fff',
                color: meses === m ? '#fff' : '#555',
                cursor: 'pointer',
                fontSize: 13,
              }}
            >
              {m}m
            </button>
          ))}
        </div>
      </div>

      {/* Conteúdo */}
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '1.5rem 2rem' }}>

        {/* KPIs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: '1.5rem' }}>
          <KpiCard label="Total de processos" value={loading ? '...' : fmtNum(kpis?.total_processos)} sub="desde 2010" color="#378ADD" />
          <KpiCard label="Total de itens"     value={loading ? '...' : fmtNum(kpis?.total_itens)}     sub="granularidade item" color="#534AB7" />
          <KpiCard label="Ticket médio"       value={loading ? '...' : fmtTicket(kpis?.ticket_medio)}   sub="por processo" color="#1D9E75" />
          <KpiCard label="Órgãos"             value={loading ? '...' : fmtNum(kpis?.total_orgaos)}    sub="entidades do estado" color="#D85A30" />
          <KpiCard label="Última atualização" value={loading ? '...' : fmtData(kpis?.data_max)}       sub="data mais recente" color="#888780" />
        </div>

        {/* Gráfico mensal */}
        <GraficoMensal meses={meses} />

        {/* Modalidade + Regime */}
        <GraficoModalidadeRegime />

        {/* Tabelas ranking */}
        <TabelasRanking />

        <p style={{ textAlign: 'center', fontSize: 11, color: '#ccc', marginTop: '2rem' }}>
          Fonte: Portal de Dados Abertos do Estado do RJ · SIGA · Licença PDDL
        </p>
      </div>
    </div>
  )
}