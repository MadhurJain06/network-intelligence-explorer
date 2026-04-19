import { useState } from 'react'
import { useGraph } from '../hooks/useGraph'
import { useImpact } from '../hooks/useImpact'
import type { Node } from '../types/graph.types'
import WorldMap from '../components/WorldMap'
import ImpactPanel from '../components/ImpactPanel'
import PredictionPanel from '../components/PredictionPanel'

const REPLACEMENTS: Record<string, string[]> = {
  "Rotterdam":                    ["Antwerp", "Hamburg", "Felixstowe", "Bremen"],
  "Hamburg":                      ["Bremerhaven", "Antwerp", "Rotterdam", "Gdansk"],
  "Antwerp":                      ["Rotterdam", "Hamburg", "Zeebrugge", "Felixstowe"],
  "Felixstowe":                   ["Southampton", "Tilbury", "Antwerp", "Rotterdam"],
  "New York":                     ["Baltimore", "Boston", "Norfolk", "Philadelphia"],
  "Los Angeles":                  ["Long Beach", "Seattle", "Oakland", "Vancouver"],
  "Vancouver":                    ["Seattle", "Los Angeles", "Prince Rupert", "Oakland"],
  "Santos":                       ["Buenos Aires", "Paranaguá", "Itajaí", "Rio de Janeiro"],
  "Dubai (Jebel Ali)":            ["Khalifa Port", "Salalah", "Colombo", "Port of Djibouti"],
  "Deendayal Port (Kandla)":      ["Mumbai (JNPT)", "Mundra", "Pipavav", "Hazira"],
  "Mumbai (JNPT)":                ["Nhava Sheva", "Mundra", "Cochin Port", "Hazira"],
  "Cochin Port":                  ["Chennai", "Tuticorin", "Colombo", "Mumbai (JNPT)"],
  "Visakhapatnam Port":           ["Chennai", "Paradip", "Syama Prasad Mookerjee Port", "Kolkata"],
  "Syama Prasad Mookerjee Port":  ["Paradip", "Chittagong", "Colombo", "Visakhapatnam Port"],
  "Colombo":                      ["Chennai", "Cochin Port", "Hambantota", "Tuticorin"],
  "Singapore":                    ["Port Klang", "Tanjung Pelepas", "Colombo", "Hong Kong"],
  "Shanghai":                     ["Ningbo", "Tianjin", "Qingdao", "Guangzhou"],
  "Tokyo":                        ["Yokohama", "Osaka", "Nagoya", "Kobe"],
  "Sydney":                       ["Melbourne", "Brisbane", "Fremantle", "Auckland"],
  "Port of Djibouti":             ["Berbera", "Salalah", "Aden", "Mombasa"],
  "Port of Durban":               ["Cape Town", "Port Elizabeth", "Maputo", "Mombasa"],
  "Port of Lagos":                ["Tema", "Abidjan", "Dakar", "Lomé"],
}

export default function TradePage() {
  const { data, loading, error }             = useGraph('trade')
  const { result, removeNode, replaceNode, reset } = useImpact('trade')
  const [selectedNode, setSelectedNode]      = useState<Node | null>(null)
  const [activeTab, setActiveTab]            = useState<'impact' | 'predict'>('impact')
  const [prediction, setPrediction]          = useState<any>(null)
  const [predLoading, setPredLoading]        = useState(false)

  if (loading) return <div style={{ padding: 40, color: '#999', fontSize: 14 }}>Loading trade network...</div>
  if (error)   return <div style={{ padding: 40, color: '#e74c3c', fontSize: 14 }}>{error}</div>
  if (!data)   return null

  const handleNodeClick = (node: Node) => {
    if (selectedNode?.id === node.id) { setSelectedNode(null); reset(); setPrediction(null) }
    else { setSelectedNode(node); reset(); setPrediction(null) }
  }

  const handleReplace = async (replacement: string) => {
    if (!selectedNode) return
    replaceNode(selectedNode.id, replacement)
    setPredLoading(true)
    try {
      const res = await fetch(
        `/api/predict?domain=trade&node_id=${encodeURIComponent(selectedNode.id)}&replacement=${encodeURIComponent(replacement)}`
      )
      setPrediction(await res.json())
      setActiveTab('predict')
    } catch { }
    setPredLoading(false)
  }

  const handleRemove = () => {
    if (selectedNode) removeNode(selectedNode.id)
    setActiveTab('impact')
    setPrediction(null)
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.2fr) minmax(0,0.8fr)', gap: 16 }}>

      {/* Left — map */}
      <div style={{ background: '#fff', border: '0.5px solid #e5e5e5', borderRadius: 12, padding: 16 }}>
        <div style={{ fontSize: 11, fontWeight: 500, letterSpacing: '0.07em', textTransform: 'uppercase', color: '#999', marginBottom: 8 }}>
          Global Trade Routes — {data.node_count} ports · {data.edge_count} routes
        </div>

        <WorldMap
          nodes={data.nodes}
          edges={data.edges}
          selectedNode={selectedNode}
          onNodeClick={handleNodeClick}
          domain="trade"
        />

        {/* Legend */}
        <div style={{ display: 'flex', gap: 16, marginTop: 10, flexWrap: 'wrap' }}>
          {[
            { color: '#e74c3c', label: 'Critical hub (btw ≥ 25%)' },
            { color: '#7f77dd', label: 'High impact (≥ 12%)' },
            { color: '#1d9e75', label: 'Connector (≥ 6%)' },
            { color: '#378add', label: 'Supportive' },
          ].map(l => (
            <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: '#888' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: l.color }} />
              {l.label}
            </div>
          ))}
        </div>

        {/* Network stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8, marginTop: 12 }}>
          {[
            { label: 'Ports',       value: data.node_count },
            { label: 'Routes',      value: data.edge_count },
            { label: 'Density',     value: data.density.toFixed(2) },
            { label: 'Flow eff.',   value: data.flow_efficiency?.toFixed(2) ?? '—' },
          ].map(m => (
            <div key={m.label} style={{ background: '#f9f9f9', borderRadius: 8, padding: '8px 10px' }}>
              <div style={{ fontSize: 10, color: '#aaa', marginBottom: 2 }}>{m.label}</div>
              <div style={{ fontSize: 16, fontWeight: 500 }}>{m.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right — analysis */}
      <div style={{ background: '#fff', border: '0.5px solid #e5e5e5', borderRadius: 12, overflow: 'hidden' }}>
        <div style={{ display: 'flex', borderBottom: '0.5px solid #e5e5e5' }}>
          {(['impact', 'predict'] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{
              flex: 1, padding: '12px 0', fontSize: 12,
              fontWeight: activeTab === tab ? 500 : 400,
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
            domain="trade"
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
            domain="trade"
          />
        )}
      </div>
    </div>
  )
}