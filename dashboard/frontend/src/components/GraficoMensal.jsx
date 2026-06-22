import { useApi } from '../hooks/useApi'
import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts'

const fmt = v => `R$ ${(v / 1e6).toFixed(1)}M`

export default function GraficoMensal({ meses = 24 }) {
  const { data, loading } = useApi('/mensal', { meses })

  if (loading) return <div style={estiloLoader}>Carregando...</div>

  const parsed = data.map(d => ({
    mes: d.mes,
    processos: parseInt(d.processos),
    valor_medio: parseInt(d.valor_medio),
  }))

  return (
    <div style={estiloCard}>
      <h3 style={estiloTitulo}>Evolução mensal — últimos {meses} meses</h3>
      <ResponsiveContainer width="100%" height={280}>
        <ComposedChart data={parsed}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="mes" tick={{ fontSize: 11 }} tickLine={false} />
          <YAxis yAxisId="left" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
          <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={fmt} />
          <Tooltip formatter={(v, name) => name === 'valor_medio' ? fmt(v) : v} />
          <Legend />
          <Bar yAxisId="left" dataKey="processos" name="Processos" fill="#378ADD" radius={[3,3,0,0]} />
          <Line yAxisId="right" type="monotone" dataKey="valor_medio" name="Valor médio" stroke="#1D9E75" strokeWidth={2} dot={false} strokeDasharray="4 4" />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}

const estiloCard   = { background: '#fff', borderRadius: 12, padding: '1.25rem', border: '1px solid #eee', marginBottom: '1.5rem' }
const estiloTitulo = { margin: '0 0 1rem', fontSize: 14, fontWeight: 500, color: '#555' }
const estiloLoader = { padding: '2rem', textAlign: 'center', color: '#aaa' }
