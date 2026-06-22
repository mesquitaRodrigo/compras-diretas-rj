import { useApi } from '../hooks/useApi'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts'

const CORES_MODAL = {
  'Dispensa - Pequenas Compras': '#378ADD',
  'Dispensa - Especial':         '#534AB7',
  'Dispensa':                    '#85B7EB',
  'Inexigibilidade':             '#1D9E75',
  'Emergencial - COVID-19':      '#D85A30',
}

const CORES_REGIME = ['#888780', '#378ADD', '#1D9E75']

const fmt = v => `R$ ${(v / 1e6).toFixed(1)}M`

export default function GraficoModalidadeRegime() {
  const modal  = useApi('/modalidade')
  const regime = useApi('/regime')

  const modalData = modal.data?.map(d => ({
    name: d.modalidade.length > 28 ? d.modalidade.slice(0, 28) + '…' : d.modalidade,
    processos: parseInt(d.processos),
    grupo: d.grupo_modalidade,
  })) ?? []

  const regimeData = regime.data?.map(d => ({
    name: d.regime,
    value: parseInt(d.processos),
  })) ?? []

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
      <div style={estiloCard}>
        <h3 style={estiloTitulo}>Processos por modalidade</h3>
        {modal.loading
          ? <Loader />
          : <ResponsiveContainer width="100%" height={300}>
              <BarChart data={modalData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 10 }} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={160} tickLine={false} axisLine={false} />
                <Tooltip />
                <Bar dataKey="processos" name="Processos" radius={[0,3,3,0]}>
                  {modalData.map((d, i) => (
                    <Cell key={i} fill={CORES_MODAL[d.grupo] ?? '#888'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
        }
      </div>

      <div style={estiloCard}>
        <h3 style={estiloTitulo}>Distribuição por lei de licitação</h3>
        {regime.loading
          ? <Loader />
          : <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={regimeData} dataKey="value" nameKey="name" cx="50%" cy="45%" outerRadius={100} label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}>
                  {regimeData.map((_, i) => (
                    <Cell key={i} fill={CORES_REGIME[i % CORES_REGIME.length]} />
                  ))}
                </Pie>
                <Legend formatter={v => <span style={{ fontSize: 12 }}>{v}</span>} />
                <Tooltip formatter={v => v.toLocaleString('pt-BR') + ' processos'} />
              </PieChart>
            </ResponsiveContainer>
        }
      </div>
    </div>
  )
}

const Loader     = () => <div style={{ padding: '2rem', textAlign: 'center', color: '#aaa' }}>Carregando...</div>
const estiloCard   = { background: '#fff', borderRadius: 12, padding: '1.25rem', border: '1px solid #eee' }
const estiloTitulo = { margin: '0 0 1rem', fontSize: 14, fontWeight: 500, color: '#555' }
