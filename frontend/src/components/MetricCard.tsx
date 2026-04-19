interface Props {
  label: string
  value: string | number
  before?: string | number
  negative?: boolean
}

export default function MetricCard({ label, value, before, negative }: Props) {
  const changed = before !== undefined && before !== value

  return (
    <div style={{
      background: 'var(--color-background-secondary, #f5f5f5)',
      borderRadius: 8, padding: '10px 14px'
    }}>
      <div style={{ fontSize: 11, color: '#888', marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 500 }}>{value}</div>
      {changed && (
        <div style={{
          fontSize: 11, marginTop: 2,
          color: negative ? '#c0392b' : '#27ae60'
        }}>
          {negative ? '↓' : '↑'} was {before}
        </div>
      )}
    </div>
  )
}