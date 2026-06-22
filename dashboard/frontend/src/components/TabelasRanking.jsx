import { useApi } from '../hooks/useApi'

const fmtReal = v => `R$ ${Number(v).toLocaleString('pt-BR')}`
const truncar = (str, n) => str?.length > n ? str.slice(0, n) + '…' : str

function Tabela({ titulo, colunas, dados, loading }) {
  return (
    <div style={estiloCard}>
      <h3 style={estiloTitulo}>{titulo}</h3>
      {loading
        ? <div style={{ padding: '2rem', textAlign: 'center', color: '#aaa' }}>Carregando...</div>
        : <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr>
                {colunas.map(c => (
                  <th key={c.key} style={{
                    textAlign: c.align ?? 'left',
                    padding: '8px 12px',
                    borderBottom: '2px solid #eee',
                    color: '#888',
                    fontWeight: 600,
                    fontSize: 11,
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    whiteSpace: 'nowrap',
                  }}>
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {dados?.map((row, i) => (
                <tr key={i} style={{ borderBottom: '1px solid #f5f5f5' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  {colunas.map(c => (
                    <td key={c.key} style={{
                      padding: '10px 12px',
                      textAlign: c.align ?? 'left',
                      color: c.color ?? '#333',
                      fontWeight: c.bold ? 500 : 400,
                      whiteSpace: c.nowrap ? 'nowrap' : 'normal',
                    }}
                      title={c.tooltip ? row[c.key] : undefined}
                    >
                      {c.format ? c.format(row[c.key]) : (c.truncate ? truncar(row[c.key], c.truncate) : row[c.key])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
      }
    </div>
  )
}

export default function TabelasRanking() {
  const orgaos       = useApi('/orgaos',       { limite: 8 })
  const fornecedores = useApi('/fornecedores',  { limite: 8 })

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
      <Tabela
        titulo="Top órgãos por valor médio"
        loading={orgaos.loading}
        dados={orgaos.data}
        colunas={[
          { key: 'nome_orgao',  label: 'Órgão',       truncate: 35, tooltip: true },
          { key: 'processos',   label: 'Processos',    align: 'right', nowrap: true },
          { key: 'valor_medio', label: 'Valor médio',  align: 'right', format: fmtReal, color: '#534AB7', bold: true, nowrap: true },
        ]}
      />
      <Tabela
        titulo="Top fornecedores por valor médio"
        loading={fornecedores.loading}
        dados={fornecedores.data}
        colunas={[
          { key: 'nome_fornecedor', label: 'Fornecedor',  truncate: 30, tooltip: true },
          { key: 'processos',       label: 'Proc.',        align: 'right', nowrap: true },
          { key: 'valor_medio',     label: 'Valor médio',  align: 'right', format: fmtReal, color: '#1D9E75', bold: true, nowrap: true },
        ]}
      />
    </div>
  )
}

const estiloCard   = { background: '#fff', borderRadius: 12, padding: '1.25rem', border: '1px solid #eee' }
const estiloTitulo = { margin: '0 0 1rem', fontSize: 14, fontWeight: 500, color: '#555' }