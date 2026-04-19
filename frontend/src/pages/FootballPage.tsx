import { useState } from 'react'
import { useGraph } from '../hooks/useGraph'
import { useImpact } from '../hooks/useImpact'
import type { Node } from '../types/graph.types'
import ImpactPanel from '../components/ImpactPanel'
import PredictionPanel from '../components/PredictionPanel'

const REPLACEMENTS: Record<string, string[]> = {
  'Fábio Henrique Tavares':              ['Georginio Wijnaldum', 'James Milner', 'Jordan Henderson', 'Curtis Jones'],
  'Jordan Brian Henderson':              ['Alex Oxlade-Chamberlain', 'Harvey Elliott', 'Curtis Jones', 'Naby Keïta'],
  'Georginio Wijnaldum':                 ['Naby Keïta', 'James Milner', 'Harvey Elliott', 'Alex Oxlade-Chamberlain'],
  'Mohamed Salah':                       ['Divock Origi', 'Takumi Minamino', 'Diogo Jota', 'Luis Díaz'],
  'Roberto Firmino Barbosa de Oliveira': ['Diogo Jota', 'Takumi Minamino', 'Divock Origi', 'Darwin Núñez'],
  'Sadio Mané':                          ['Divock Origi', 'Takumi Minamino', 'Diogo Jota', 'Luis Díaz'],
  'Trent Alexander-Arnold':             ['James Milner', 'Joe Gomez', 'Conor Bradley', 'Neco Williams'],
  'Joël Andre Job Matip':               ['Ibrahima Konaté', 'Joe Gomez', 'Nat Phillips', 'Ben Davies'],
  'Virgil van Dijk':                    ['Joe Gomez', 'Ibrahima Konaté', 'Joël Matip', 'Nat Phillips'],
  'Andrew Robertson':                   ['Konstantinos Tsimikas', 'James Milner', 'Adam Lewis', 'Neco Williams'],
  'Alisson Ramsés Becker':              ['Caoimhin Kelleher', 'Adrian', 'Loris Karius', 'Mignolet'],
}

function nodeColor(btw: number): string {
  if (btw >= 0.15) return '#e74c3c'
  if (btw >= 0.08) return '#7f77dd'
  if (btw >= 0.04) return '#1d9e75'
  return '#378add'
}

function nodeRadius(btw: number): number {
  if (btw >= 0.15) return 17
  if (btw >= 0.08) return 14
  return 11
}

// Shorten long player names for display
function shortName(full: string): string {
  const parts = full.split(' ')
  if (parts.length <= 2) return parts[parts.length - 1]
  return parts[parts.length - 1]
}

export default function FootballPage() {
  const [team, setTeam]               = useState('Liverpool')
  const { data, loading, error }      = useGraph('football')
  const { result, removeNode, replaceNode, reset } = useImpact('football')
  const [selectedNode, setSelectedNode] = useState<Node | null>(null)
  const [activeTab, setActiveTab]     = useState<'impact' | 'predict'>('impact')
  const [prediction, setPrediction]   = useState<any>(null)
  const [predLoading, setPredLoading] = useState(false)

  if (loading) return (
    <div style={{ padding: 40, color: '#999', fontSize: 14 }}>
      Loading match data from StatsBomb...
    </div>
  )
  if (error) return (
    <div style={{ padding: 40, color: '#e74c3c', fontSize: 14 }}>{error}</div>
  )
  if (!data) return null

  const PW = 560, PH = 400

  const handleNodeClick = (node: Node) => {
    if (selectedNode?.id === node.id) {
      setSelectedNode(null); reset(); setPrediction(null)
    } else {
      setSelectedNode(node); reset(); setPrediction(null)
    }
  }

  const handleReplace = async (replacement: string) => {
    if (!selectedNode) return
    replaceNode(selectedNode.id, replacement)

    // also fetch prediction
    setPredLoading(true)
    try {
      const res = await fetch(
        `/api/predict?domain=football&node_id=${encodeURIComponent(selectedNode.id)}&replacement=${encodeURIComponent(replacement)}&team=${encodeURIComponent(team)}`
      )
      const data = await res.json()
      setPrediction(data)
      setActiveTab('predict')
    } catch { /* ignore */ }
    setPredLoading(false)
  }

  const handleRemove = () => {
    if (selectedNode) removeNode(selectedNode.id)
    setActiveTab('impact')
    setPrediction(null)
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.1fr) minmax(0,0.9fr)', gap: 16 }}>

      {/* ── LEFT: Pitch ── */}
      <div style={{ background: '#fff', border: '0.5px solid #e5e5e5', borderRadius: 12, padding: 16 }}>

        {/* Team selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <span style={{ fontSize: 11, color: '#999', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.07em' }}>
            Team
          </span>
          {['Liverpool', 'Tottenham Hotspur'].map(t => (
            <button key={t} onClick={() => { setTeam(t); setSelectedNode(null); reset(); setPrediction(null) }}
              style={{
                fontSize: 12, padding: '4px 12px', borderRadius: 20, cursor: 'pointer',
                border: '0.5px solid',
                borderColor: team === t ? 'transparent' : '#ddd',
                background: team === t ? '#eeedfe' : 'transparent',
                color: team === t ? '#534ab7' : '#666',
                fontWeight: team === t ? 500 : 400,
              }}>
              {t}
            </button>
          ))}
        </div>

        <div style={{ fontSize: 11, color: '#aaa', marginBottom: 10 }}>
          Tottenham vs Liverpool · Champions League Final 2019 · Click a player to analyze
        </div>

        <svg viewBox={`0 0 ${PW} ${PH}`} style={{ width: '100%', borderRadius: 8, cursor: 'default' }}>

          {/* Pitch bg */}
          <rect width={PW} height={PH} fill="#1a7a3c" rx="6" />
          {[0,1,2,3,4,5,6,7].map(i => (
            <rect key={i} x={0} y={i*PH/8} width={PW} height={PH/8}
              fill={i%2===0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)'} />
          ))}

          {/* Pitch lines */}
          <g stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" fill="none">
            <rect x={PW*0.06} y={PH*0.04} width={PW*0.88} height={PH*0.92} />
            <line x1={PW*0.06} y1={PH*0.5} x2={PW*0.94} y2={PH*0.5} />
            <circle cx={PW*0.5} cy={PH*0.5} r={PW*0.09} />
            <circle cx={PW*0.5} cy={PH*0.5} r={3} fill="rgba(255,255,255,0.45)" />
            <rect x={PW*0.25} y={PH*0.04} width={PW*0.50} height={PH*0.19} />
            <rect x={PW*0.25} y={PH*0.77} width={PW*0.50} height={PH*0.19} />
            <rect x={PW*0.37} y={PH*0.04} width={PW*0.26} height={PH*0.09} />
            <rect x={PW*0.37} y={PH*0.87} width={PW*0.26} height={PH*0.09} />
            <path d={`M ${PW*0.34} ${PH*0.23} A ${PW*0.09} ${PW*0.09} 0 0 0 ${PW*0.66} ${PH*0.23}`} />
            <path d={`M ${PW*0.34} ${PH*0.77} A ${PW*0.09} ${PW*0.09} 0 0 1 ${PW*0.66} ${PH*0.77}`} />
          </g>

          {/* Pass edges */}
          {data.edges.map((e, i) => {
            const ap = data.nodes.find(n => n.id === e.source)
            const bp = data.nodes.find(n => n.id === e.target)
            if (!ap || !bp) return null
            if (ap.x === undefined || ap.y === undefined) return null
            if (bp.x === undefined || bp.y === undefined) return null
            const isActive = selectedNode &&
              (selectedNode.id === e.source || selectedNode.id === e.target)
            const opacity = selectedNode ? (isActive ? 0.85 : 0.06) : 0.18
            const w = Math.min((e.weight / 6), 4)
            return (
              <line key={i}
                x1={ap.x * PW} y1={ap.y * PH}
                x2={bp.x * PW} y2={bp.y * PH}
                stroke={isActive ? '#f39c12' : 'rgba(255,255,255,1)'}
                strokeWidth={isActive ? Math.max(w, 2) : Math.max(w * 0.6, 0.8)}
                opacity={opacity}
              />
            )
          })}

          {/* Player nodes */}
          {data.nodes.map(node => {
            if (node.x === undefined || node.y === undefined) return null
            const cx    = node.x * PW
            const cy    = node.y * PH
            const r     = nodeRadius(node.betweenness)
            const isSel = selectedNode?.id === node.id
            const color = nodeColor(node.betweenness)
            const dimmed = selectedNode && !isSel

            return (
              <g key={node.id} onClick={() => handleNodeClick(node)}
                style={{ cursor: 'pointer' }} opacity={dimmed ? 0.45 : 1}>

                {/* Critical pulse ring */}
                {node.betweenness >= 0.15 && (
                  <circle cx={cx} cy={cy} r={r+7}
                    fill="none" stroke={color} strokeWidth="1.5" opacity="0.35" />
                )}
                {/* Selection ring */}
                {isSel && (
                  <circle cx={cx} cy={cy} r={r+5}
                    fill="none" stroke="#f39c12" strokeWidth="2.5" />
                )}
                {/* Node circle */}
                <circle cx={cx} cy={cy} r={r} fill={color} />

                {/* Position short label */}
                <text x={cx} y={cy+4} textAnchor="middle"
                  fontSize="9" fontWeight="600" fill="white" style={{ pointerEvents: 'none' }}>
                  {node.pos_short}
                </text>

                {/* Name tag background */}
                <rect x={cx-30} y={cy+r+3} width={60} height={14} rx="3"
                  fill="rgba(0,0,0,0.60)" />
                {/* Name label */}
                <text x={cx} y={cy+r+13} textAnchor="middle"
                  fontSize="9" fill="white" style={{ pointerEvents: 'none' }}>
                  {shortName(node.id)}
                </text>
              </g>
            )
          })}
        </svg>

        {/* Legend */}
        <div style={{ display: 'flex', gap: 16, marginTop: 10, flexWrap: 'wrap' }}>
          {[
            { color: '#e74c3c', label: 'Critical (btw ≥ 15%)' },
            { color: '#7f77dd', label: 'High impact (≥ 8%)' },
            { color: '#1d9e75', label: 'Connector (≥ 4%)' },
            { color: '#378add', label: 'Supportive' },
          ].map(l => (
            <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: '#888' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: l.color }} />
              {l.label}
            </div>
          ))}
        </div>

        {/* Network stats bar */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8, marginTop: 12 }}>
          {[
            { label: 'Players',      value: data.node_count },
            { label: 'Pass links',   value: data.edge_count },
            { label: 'Density',      value: data.density.toFixed(2) },
            { label: 'Flow eff.',    value: data.flow_efficiency?.toFixed(2) ?? '—' },
          ].map(m => (
            <div key={m.label} style={{ background: '#f9f9f9', borderRadius: 8, padding: '8px 10px' }}>
              <div style={{ fontSize: 10, color: '#aaa', marginBottom: 2 }}>{m.label}</div>
              <div style={{ fontSize: 16, fontWeight: 500 }}>{m.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── RIGHT: Analysis ── */}
      <div style={{ background: '#fff', border: '0.5px solid #e5e5e5', borderRadius: 12, overflow: 'hidden' }}>

        {/* Tab bar */}
        <div style={{ display: 'flex', borderBottom: '0.5px solid #e5e5e5' }}>
          {(['impact', 'predict'] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              style={{
                flex: 1, padding: '12px 0', fontSize: 12, fontWeight: activeTab === tab ? 500 : 400,
                cursor: 'pointer', border: 'none',
                borderBottom: activeTab === tab ? '2px solid #7f77dd' : '2px solid transparent',
                background: 'transparent',
                color: activeTab === tab ? '#534ab7' : '#999',
                textTransform: 'capitalize',
              }}>
              {tab === 'impact' ? 'Impact Analysis' : 'Prediction'}
            </button>
          ))}
        </div>

        {activeTab === 'impact' && (
          <ImpactPanel
            node={selectedNode}
            result={result}
            domain="football"
            replacements={REPLACEMENTS[selectedNode?.id ?? ''] ?? []}
            onReplace={handleReplace}
            onRemove={handleRemove}
            onReset={() => { setSelectedNode(null); reset(); setPrediction(null) }}
          />
        )}

        {activeTab === 'predict' && (
          <PredictionPanel
            prediction={prediction}
            loading={predLoading}
            domain="football"
          />
        )}
      </div>
    </div>
  )
}