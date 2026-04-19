import axios from 'axios'
import type { GraphData, SimulationResult, Domain } from '../types/graph.types'

const api = axios.create({ baseURL: '/api' })

export const getGraph = async (domain: Domain): Promise<GraphData> => {
  const res = await api.get(`/graph?domain=${domain}`)
  return res.data
}

export const getCentrality = async (domain: Domain) => {
  const res = await api.get(`/centrality?domain=${domain}`)
  return res.data
}

export const getInsights = async (domain: Domain): Promise<string[]> => {
  const res = await api.get(`/insights?domain=${domain}`)
  return res.data.insights
}

export const simulateRemove = async (
  domain: Domain,
  nodeId: string
): Promise<SimulationResult> => {
  const res = await api.post(
    `/simulate/remove-node?domain=${domain}&node_id=${encodeURIComponent(nodeId)}`
  )
  return res.data
}

export const simulateReplace = async (
  domain: Domain,
  nodeId: string,
  replacement: string
): Promise<SimulationResult> => {
  const res = await api.post(
    `/simulate/replace-node?domain=${domain}&node_id=${encodeURIComponent(nodeId)}&replacement=${encodeURIComponent(replacement)}`
  )
  return res.data
}