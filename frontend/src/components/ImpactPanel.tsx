import type { Node, SimulationResult } from '../types/graph.types'
import MetricCard from './MetricCard'

const REPLACEMENTS: Record<string, string[]> = {
  football: ['Henderson', 'Wijnaldum', 'Milner', 'Curtis Jones', 'Thiago'],
  trade:    ['Antwerp', 'Hamburg', 'Bremen', 'Felixstowe'],
  cargo:    ['Port Klang', 'Tanjung Pelepas', 'Colombo', 'Batam'],
}

interface Props {
  node:         Node | null
  result:       SimulationResult | null
  domain:       string
  replacements: string[]
  onReplace:    (replacement: string) => void
  onRemove:     () => void
  onReset:      () => void
}

export default function ImpactPanel({
  node, result, domain, replacements, onReplace, onRemove, onReset
}: Props) {
  if (!node) return (
    <div style={{ padding: 24, color: '#999', fontSize: 14 }}>
      Click a node on the left to analyze its impact.
    </div>
  )

  const before = result?.before
  const after  = result?.after

  return (
    <div style={{ padding: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
        <div style={{
          width: 10, height: 10, borderRadius: '50%',
          background: node.betweenness >= 0.35 ? '#e74c3c' : '#7f77dd'
        }} />
        <span style={{ fontSize: 16, fontWeight: 500 }}>{node.label}</span>
        <span style={{
          fontSize: 11, padding: '2px 8px', borderRadius: 20,
          background: node.betweenness >= 0.35 ? '#fde8e8' : '#eeedfe',
          color:      node.betweenness >= 0.35 ? '#c0392b' : '#534ab7'
        }}>
          {node.betweenness >= 0.35 ? 'Critical hub'
            : node.betweenness >= 0.2 ? 'High impact' : 'Supportive'}
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 }}>
        <MetricCard
          label="Betweenness"
          value={`${(node.betweenness * 100).toFixed(1)}%`}
        />
        <MetricCard
          label="Degree (norm)"
          value={`${(node.degree_norm * 100).toFixed(0)}%`}
        />
        <MetricCard
          label="Network density"
          value={after  ? after.density.toFixed(3)  : before?.density.toFixed(3)  ?? '—'}
          before={before ? before.density.toFixed(3) : undefined}
          negative
        />
        <MetricCard
          label="Avg path length"
          value={after  ? after.avg_path?.toFixed(2)  ?? '—' : before?.avg_path?.toFixed(2) ?? '—'}
          before={before ? before.avg_path?.toFixed(2) : undefined}
          negative={false}
        />
      </div>

      <div style={{ fontSize: 12, color: '#888', marginBottom: 8 }}>Replace with:</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 12 }}>
        {replacements.map(r => (
          <button key={r} onClick={() => onReplace(r)} style={{
            fontSize: 12, padding: '6px 10px', borderRadius: 8, cursor: 'pointer',
            border: '0.5px solid #ddd', background: 'transparent', textAlign: 'left'
          }}>
            + {r}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={onRemove} style={{
          fontSize: 12, padding: '6px 12px', borderRadius: 8, cursor: 'pointer',
          border: '0.5px solid #e74c3c', color: '#e74c3c', background: 'transparent'
        }}>
          Remove node
        </button>
        <button onClick={onReset} style={{
          fontSize: 12, padding: '6px 12px', borderRadius: 8, cursor: 'pointer',
          border: '0.5px solid #ddd', background: 'transparent'
        }}>
          Reset
        </button>
      </div>
    </div>
  )
}