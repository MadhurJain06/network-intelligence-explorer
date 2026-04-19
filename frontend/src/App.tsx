import { useState } from 'react'
import type { Domain } from './types/graph.types'
import FootballPage from './pages/FootballPage'
import TradePage from './pages/TradePage'
import CargoPage from './pages/CargoPage'

export default function App() {
  const [domain, setDomain] = useState<Domain>('football')

  return (
    <div style={{
      minHeight: '100vh',
      background: '#f9f9f9',
      fontFamily: 'sans-serif'
    }}>

      {/* Top navbar */}
      <div style={{
        background: '#fff',
        borderBottom: '0.5px solid #e5e5e5',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        gap: 32,
        height: 52
      }}>
        <span style={{ fontWeight: 500, fontSize: 15 }}>
          Network Intelligence Explorer
        </span>

        <div style={{ display: 'flex', gap: 6 }}>
          {(['football', 'trade', 'cargo'] as Domain[]).map(d => (
            <button
              key={d}
              onClick={() => setDomain(d)}
              style={{
                fontSize: 12,
                padding: '5px 14px',
                borderRadius: 20,
                border: '0.5px solid',
                borderColor: domain === d ? 'transparent' : '#ddd',
                background: domain === d ? '#eeedfe' : 'transparent',
                color: domain === d ? '#534ab7' : '#666',
                fontWeight: domain === d ? 500 : 400,
                cursor: 'pointer',
                textTransform: 'capitalize'
              }}
            >
              {d === 'football' ? 'Football' : d === 'trade' ? 'Trade Routes' : 'Cargo Network'}
            </button>
          ))}
        </div>
      </div>

      {/* Page content */}
      <div style={{ padding: '20px 24px' }}>
        {domain === 'football' && <FootballPage />}
        {domain === 'trade'    && <TradePage />}
        {domain === 'cargo'    && <CargoPage />}
      </div>

    </div>
  )
}