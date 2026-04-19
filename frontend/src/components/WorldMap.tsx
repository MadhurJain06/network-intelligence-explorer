import { useEffect, useRef } from 'react'
import type { Node, Edge } from '../types/graph.types'

interface Props {
  nodes:        Node[]
  edges:        Edge[]
  selectedNode: Node | null
  onNodeClick:  (node: Node) => void
  domain:       'trade' | 'cargo'
}

function nodeColor(btw: number): string {
  if (btw >= 0.25) return '#e74c3c'
  if (btw >= 0.12) return '#7f77dd'
  if (btw >= 0.06) return '#1d9e75'
  return '#378add'
}

function nodeRadius(btw: number): number {
  if (btw >= 0.25) return 11
  if (btw >= 0.12) return 9
  if (btw >= 0.06) return 7
  return 6
}

export default function WorldMap({ nodes, edges, selectedNode, onNodeClick, domain }: Props) {
  const mapRef      = useRef<any>(null)
  const instanceRef = useRef<any>(null)
  const linesRef    = useRef<any[]>([])
  const markersRef  = useRef<any[]>([])

  useEffect(() => {
    // dynamically import leaflet to avoid SSR issues
    import('leaflet').then(L => {
      // fix default icon path issue with vite
      delete (L.Icon.Default.prototype as any)._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: '',
        iconUrl: '',
        shadowUrl: '',
      })

      if (instanceRef.current) return // already initialized

      const map = L.map(mapRef.current!, {
        center:          [20, 60],
        zoom:            2,
        minZoom:         2,
        maxZoom:         8,
        zoomControl:     true,
        attributionControl: true,
      })

      // OpenStreetMap tiles — free, no API key needed
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map)

      instanceRef.current = map
    })

    return () => {
      if (instanceRef.current) {
        instanceRef.current.remove()
        instanceRef.current = null
      }
    }
  }, [])

  // Draw edges + nodes whenever data or selection changes
  useEffect(() => {
    if (!instanceRef.current || nodes.length === 0) return

    import('leaflet').then(L => {
      const map = instanceRef.current

      // clear previous layers
      linesRef.current.forEach(l => map.removeLayer(l))
      markersRef.current.forEach(m => map.removeLayer(m))
      linesRef.current  = []
      markersRef.current = []

      const nodeMap = new Map(nodes.map(n => [n.id, n]))

      // draw route lines
      edges.forEach(edge => {
        const a = nodeMap.get(edge.source)
        const b = nodeMap.get(edge.target)
        if (!a?.lat || !a?.lng || !b?.lat || !b?.lng) return

        const isActive = selectedNode &&
          (selectedNode.id === edge.source || selectedNode.id === edge.target)

        const line = L.polyline(
          [[a.lat, a.lng], [b.lat, b.lng]],
          {
            color:   isActive ? '#f39c12' : '#7f77dd',
            weight:  isActive ? 2.5 : 1,
            opacity: isActive ? 0.85 : 0.25,
            dashArray: isActive ? undefined : '4 6',
          }
        ).addTo(map)

        linesRef.current.push(line)
      })

      // draw port markers
      nodes.forEach(node => {
        if (!node.lat || !node.lng) return

        const isSel  = selectedNode?.id === node.id
        const color  = nodeColor(node.betweenness)
        const radius = nodeRadius(node.betweenness)
        const dimmed = selectedNode && !isSel

        const marker = L.circleMarker([node.lat, node.lng], {
          radius:      isSel ? radius + 4 : radius,
          fillColor:   color,
          color:       isSel ? '#f39c12' : color,
          weight:      isSel ? 3 : 1.5,
          opacity:     dimmed ? 0.35 : 1,
          fillOpacity: dimmed ? 0.25 : 0.85,
        }).addTo(map)

        // tooltip on hover
        marker.bindTooltip(`
          <div style="font-size:12px;font-weight:500;margin-bottom:2px">${node.label}</div>
          <div style="font-size:11px;color:#666">${node.region ?? ''}</div>
          <div style="font-size:11px;color:#888">Betweenness: ${(node.betweenness * 100).toFixed(1)}%</div>
          <div style="font-size:11px;color:#888">Degree: ${node.degree}</div>
        `, {
          permanent:  false,
          direction:  'top',
          offset:     [0, -8],
          className:  'port-tooltip',
        })

        marker.on('click', () => onNodeClick(node))
        markersRef.current.push(marker)
      })
    })
  }, [nodes, edges, selectedNode])

  return (
    <div style={{ position: 'relative', width: '100%', height: '440px' }}>
      {/* Leaflet CSS */}
      <link
        rel="stylesheet"
        href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
      />
      <style>{`
        .port-tooltip {
          background: white;
          border: 0.5px solid #e5e5e5;
          border-radius: 6px;
          padding: 6px 10px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        .port-tooltip .leaflet-tooltip-tip { display: none; }
        .leaflet-container { border-radius: 8px; }
      `}</style>
      <div ref={mapRef} style={{ width: '100%', height: '100%', borderRadius: 8 }} />
    </div>
  )
}