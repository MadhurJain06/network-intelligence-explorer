import { useState } from 'react'
import { simulateRemove, simulateReplace } from '../api/graphApi'
import type { SimulationResult, Domain } from '../types/graph.types'

export function useImpact(domain: Domain) {
  const [result, setResult]   = useState<SimulationResult | null>(null)
  const [loading, setLoading] = useState(false)

  const removeNode = async (nodeId: string) => {
    setLoading(true)
    const res = await simulateRemove(domain, nodeId)
    setResult(res)
    setLoading(false)
  }

  const replaceNode = async (nodeId: string, replacement: string) => {
    setLoading(true)
    const res = await simulateReplace(domain, nodeId, replacement)
    setResult(res)
    setLoading(false)
  }

  const reset = () => setResult(null)

  return { result, loading, removeNode, replaceNode, reset }
}