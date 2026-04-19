import { useState } from 'react'
import { useGraph } from '../hooks/useGraph'
import { useImpact } from '../hooks/useImpact'
import type { Node } from '../types/graph.types'
import WorldMap from '../components/WorldMap'
import ImpactPanel from '../components/ImpactPanel'
import PredictionPanel from '../components/PredictionPanel'

const REPLACEMENTS: Record<string, string[]> = {
  "Port of Singapore":            ["Port Klang", "Tanjung Pelepas", "Colombo", "Batam"],
  "Hong Kong":                    ["Shenzhen (Yantian)", "Guangzhou Nansha", "Ningbo", "Busan"],
  "Shanghai":                     ["Ningbo", "Tianjin", "Qingdao", "Shenzhen (Yantian)"],
  "Ningbo":                       ["Shanghai", "Tianjin", "Qingdao", "Xiamen"],
  "Shenzhen (Yantian)":           ["Hong Kong", "Guangzhou Nansha", "Chiwan", "Shekou"],
  "Busan":                        ["Incheon", "Nagoya", "Osaka", "Tokyo"],
  "Port Klang":                   ["Tanjung Pelepas", "Penang", "Johor", "Batam"],
  "Tanjung Pelepas":              ["Port Klang", "Batam", "Johor Bahru", "Pasir Gudang"],
  "Laem Chabang":                 ["Bangkok", "Map Ta Phut", "Singapore", "Port Klang"],
  "Tanjung Priok (Jakarta)":      ["Tanjung Perak (Surabaya)", "Belawan", "Batam", "Singapore"],
  "Colombo":                      ["Chennai", "Cochin Port", "Hambantota", "Tuticorin"],
  "Deendayal Port (Kandla)":      ["Mundra", "Pipavav", "Mumbai (JNPT)", "Hazira"],
  "Cochin Port":                  ["Chennai", "Tuticorin", "Colombo", "Mumbai (JNPT)"],
  "Visakhapatnam Port":           ["Chennai", "Paradip", "Syama Prasad Mookerjee Port", "Ennore"],
  "Syama Prasad Mookerjee Port":  ["Paradip", "Chittagong", "Colombo", "Visakhapatnam Port"],
  "Jebel Ali":                    ["Khalifa Port (Abu Dhabi)", "Salalah", "Colombo", "Port of Djibouti"],
  "Khalifa Port (Abu Dhabi)":     ["Jebel Ali", "Salalah", "Muscat", "Hamad Port"],
  "Port of Djibouti":             ["Berbera", "Salalah", "Aden", "Mombasa"],
  "Port of Durban":               ["Cape Town", "Port Elizabeth", "Maputo", "Mombasa"],
  "Rotterdam":                    ["Antwerp", "Hamburg", "Bremen", "Felixstowe"],
  "Hamburg":                      ["Bremerhaven", "Antwerp", "Gdansk", "Rotterdam"],
}

export default function CargoPage() {
  const { data, loading, error }             = useGraph('cargo')
  const { result, removeNode, replaceNode, reset } = useImpact('cargo')
  const [selectedNode, setSelectedNode]      = useState<Node | null>(null)
  const [activeTab, setActiveTab]            = useState<'impact' | 'predict'>('impact')
  const [prediction, setPrediction]          = useState<any>(null)
  const [predLoading, setPredLoading]        = useState(false)

  if (loading) return <div style={{ padding: 40, color: '#999', fontSize: 14 }}>Loading cargo network...</div>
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
        `/api/predict?domain=cargo&node_id=${encodeURIComponent(selectedNode.id)}&replacement=${encodeURIComponent(replacement)}`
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

      <div style={{ background: '#fff', border: '0.5px solid #e5e5e5', borderRadius: 12, padding: 16 }}>
        <div style={{ fontSize: 11, fontWeight: 500, letterSpacing: '0.07em', textTransform: 'uppercase', color: '#999', marginBottom: 8 }}>
          Global Cargo Network — {data.node_count} ports · {data.edge_count} lanes
        </div>

        <WorldMap
          nodes={data.nodes}
          edges={data.edges}
          selectedNode={selectedNode}
          onNodeClick={handleNodeClick}
          domain="cargo"
        />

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

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8, marginTop: 12 }}>
          {[
            { label: 'Ports',     value: data.node_count },
            { label: 'Lanes',     value: data.edge_count },
            { label: 'Density',   value: data.density.toFixed(2) },
            { label: 'Flow eff.', value: data.flow_efficiency?.toFixed(2) ?? '—' },
          ].map(m => (
            <div key={m.label} style={{ background: '#f9f9f9', borderRadius: 8, padding: '8px 10px' }}>
              <div style={{ fontSize: 10, color: '#aaa', marginBottom: 2 }}>{m.label}</div>
              <div style={{ fontSize: 16, fontWeight: 500 }}>{m.value}</div>
            </div>
          ))}
        </div>
      </div>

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
            domain="cargo"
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
            domain="cargo"
          />
        )}
      </div>
    </div>
  )
}