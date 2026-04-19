export interface Node {
  id:               string
  label:            string
  betweenness:      number
  degree:           number
  degree_norm:      number
  clustering:       number
  x?:               number
  y?:               number
  lat?:             number
  lng?:             number
  region?:          string
  position?:        string
  pos_short?:       string
  passes_made?:     number
  passes_received?: number
}

export interface Edge {
  source: string
  target: string
  weight: number
}

export interface GraphData {
  nodes:            Node[]
  edges:            Edge[]
  density:          number
  avg_path:         number | null
  flow_efficiency?: number
  node_count:       number
  edge_count:       number
  top_hub:          string | null
}

export interface ImpactMetrics {
  density: number
  avg_path: number | null
  node_count: number
  edge_count: number
  top_hub: string | null
}

export interface SimulationResult {
  removed_node: string
  replacement?: string
  before: ImpactMetrics
  after: ImpactMetrics
  delta: Record<string, number>
  recovery?: Record<string, number>
}

export type Domain = 'football' | 'trade' | 'cargo'