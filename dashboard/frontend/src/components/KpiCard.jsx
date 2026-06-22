export default function KpiCard({ label, value, sub, color = '#378ADD' }) {
  return (
    <div style={{
      background: '#f8f9fa',
      borderRadius: 10,
      padding: '1rem 1.25rem',
      borderLeft: `4px solid ${color}`,
    }}>
      <p style={{ margin: '0 0 4px', fontSize: 12, color: '#888', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
        {label}
      </p>
      <p style={{ margin: 0, fontSize: 24, fontWeight: 500, color: '#1a1a1a' }}>
        {value}
      </p>
      {sub && <p style={{ margin: '2px 0 0', fontSize: 11, color: '#aaa' }}>{sub}</p>}
    </div>
  )
}
