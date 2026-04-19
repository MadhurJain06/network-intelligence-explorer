import { useState, useEffect } from 'react'
import { getGraph } from '../api/graphApi'
import type { GraphData, Domain } from '../types/graph.types'

export function useGraph(domain: Domain) {
  const [data, setData]       = useState<GraphData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    getGraph(domain)
      .then(setData)
      .catch(() => setError('Failed to load graph data'))
      .finally(() => setLoading(false))
  }, [domain])

  return { data, loading, error }
}
// export const getGraph = async (domain: Domain): Promise<GraphData> => {
//   const params = domain === 'football'
//     ? `domain=${domain}&team=Liverpool`
//     : `domain=${domain}`
//   const res = await api.get(`/graph?${params}`)
//   return res.data
// }
