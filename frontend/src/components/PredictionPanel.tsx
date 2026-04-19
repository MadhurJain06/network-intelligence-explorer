interface Props {
  prediction: any
  loading:    boolean
  domain:     'football' | 'trade' | 'cargo'
}

export default function PredictionPanel({ prediction, loading, domain }: Props) {
  if (loading) return (
    <div style={{ padding: 24, color: '#999', fontSize: 13 }}>
      Running prediction model...
    </div>
  )

  if (!prediction) return (
    <div style={{ padding: 24, color: '#999', fontSize: 13 }}>
      Select a node and pick a replacement to see the predicted outcome.
    </div>
  )

  const isFootball = domain === 'football'

  return (
    <div style={{ padding: 16 }}>

      {/* Header */}
      <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: 13, color: '#999', marginBottom: 4 }}>
          {isFootball ? 'If' : 'If'}{' '}
          <b style={{ color: '#2c2c2a' }}>{prediction.removed}</b>
          {isFootball ? ' is replaced by ' : ' is closed, rerouted via '}
          <b style={{ color: '#2c2c2a' }}>{prediction.replacement ?? prediction.rerouted_through}</b>
        </div>
      </div>

      {isFootball ? (
        <>
          {/* xG cards */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 }}>
            <div style={{ background: '#f9f9f9', borderRadius: 8, padding: '10px 12px' }}>
              <div style={{ fontSize: 11, color: '#aaa', marginBottom: 3 }}>xG before</div>
              <div style={{ fontSize: 26, fontWeight: 500 }}>{prediction.xG_before}</div>
              <div style={{ fontSize: 11, color: '#aaa' }}>expected goals</div>
            </div>
            <div style={{ background: '#f9f9f9', borderRadius: 8, padding: '10px 12px' }}>
              <div style={{ fontSize: 11, color: '#aaa', marginBottom: 3 }}>xG after</div>
              <div style={{ fontSize: 26, fontWeight: 500, color: prediction.xG_delta >= 0 ? '#27ae60' : '#e74c3c' }}>
                {prediction.xG_after}
              </div>
              <div style={{ fontSize: 11, color: prediction.xG_delta >= 0 ? '#27ae60' : '#e74c3c' }}>
                {prediction.xG_delta >= 0 ? '▲' : '▼'} {Math.abs(prediction.xG_delta).toFixed(2)} xG
              </div>
            </div>
          </div>

          {/* Flow efficiency */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 }}>
            <div style={{ background: '#f9f9f9', borderRadius: 8, padding: '10px 12px' }}>
              <div style={{ fontSize: 11, color: '#aaa', marginBottom: 3 }}>Flow efficiency before</div>
              <div style={{ fontSize: 20, fontWeight: 500 }}>{(prediction.flow_before * 100).toFixed(1)}%</div>
            </div>
            <div style={{ background: '#f9f9f9', borderRadius: 8, padding: '10px 12px' }}>
              <div style={{ fontSize: 11, color: '#aaa', marginBottom: 3 }}>Flow efficiency after</div>
              <div style={{ fontSize: 20, fontWeight: 500, color: prediction.flow_after >= prediction.flow_before ? '#27ae60' : '#e74c3c' }}>
                {(prediction.flow_after * 100).toFixed(1)}%
              </div>
            </div>
          </div>

          {/* Pass accuracy of replacement */}
          <div style={{ background: '#f9f9f9', borderRadius: 8, padding: '10px 12px', marginBottom: 14 }}>
            <div style={{ fontSize: 11, color: '#aaa', marginBottom: 6 }}>
              {prediction.replacement} — pass accuracy profile
            </div>
            <div style={{ background: '#e5e5e5', borderRadius: 4, height: 6, overflow: 'hidden' }}>
              <div style={{
                height: '100%', borderRadius: 4, background: '#7f77dd',
                width: `${(prediction.pass_accuracy * 100).toFixed(0)}%`,
                transition: 'width 0.4s'
              }} />
            </div>
            <div style={{ fontSize: 11, color: '#666', marginTop: 4 }}>
              {(prediction.pass_accuracy * 100).toFixed(0)}% pass accuracy
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Transit days */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 }}>
            <div style={{ background: '#f9f9f9', borderRadius: 8, padding: '10px 12px' }}>
              <div style={{ fontSize: 11, color: '#aaa', marginBottom: 3 }}>Transit days before</div>
              <div style={{ fontSize: 26, fontWeight: 500 }}>{prediction.transit_days_before}</div>
              <div style={{ fontSize: 11, color: '#aaa' }}>days avg</div>
            </div>
            <div style={{ background: '#f9f9f9', borderRadius: 8, padding: '10px 12px' }}>
              <div style={{ fontSize: 11, color: '#aaa', marginBottom: 3 }}>Transit days after</div>
              <div style={{ fontSize: 26, fontWeight: 500, color: prediction.days_delta > 0 ? '#e74c3c' : '#27ae60' }}>
                {prediction.transit_days_after}
              </div>
              <div style={{ fontSize: 11, color: prediction.days_delta > 0 ? '#e74c3c' : '#27ae60' }}>
                {prediction.days_delta > 0 ? '▲' : '▼'} {Math.abs(prediction.days_delta)} days
              </div>
            </div>
          </div>

          {/* Cost */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 }}>
            <div style={{ background: '#f9f9f9', borderRadius: 8, padding: '10px 12px' }}>
              <div style={{ fontSize: 11, color: '#aaa', marginBottom: 3 }}>Cost before</div>
              <div style={{ fontSize: 20, fontWeight: 500 }}>${prediction.cost_usd_before.toLocaleString()}</div>
            </div>
            <div style={{ background: '#f9f9f9', borderRadius: 8, padding: '10px 12px' }}>
              <div style={{ fontSize: 11, color: '#aaa', marginBottom: 3 }}>Cost after</div>
              <div style={{ fontSize: 20, fontWeight: 500, color: prediction.cost_delta > 0 ? '#e74c3c' : '#27ae60' }}>
                ${prediction.cost_usd_after.toLocaleString()}
              </div>
              <div style={{ fontSize: 11, color: prediction.cost_delta > 0 ? '#e74c3c' : '#27ae60' }}>
                {prediction.cost_delta > 0 ? '+' : ''}${prediction.cost_delta.toLocaleString()}
              </div>
            </div>
          </div>

          <div style={{ background: '#f9f9f9', borderRadius: 8, padding: '10px 12px', marginBottom: 14 }}>
            <div style={{ fontSize: 11, color: '#aaa', marginBottom: 3 }}>Avg path length</div>
            <div style={{ fontSize: 13 }}>
              {prediction.avg_path_before} hops → {' '}
              <span style={{ color: prediction.avg_path_after > prediction.avg_path_before ? '#e74c3c' : '#27ae60', fontWeight: 500 }}>
                {prediction.avg_path_after} hops
              </span>
            </div>
          </div>
        </>
      )}

      {/* Verdict */}
      <div style={{
        padding: '10px 14px', borderRadius: 8, fontSize: 12, lineHeight: 1.7,
        borderLeft: '2px solid #7f77dd',
        background: '#f9f9f9', color: '#555'
      }}>
        <b style={{ color: '#2c2c2a' }}>Verdict: </b>{prediction.verdict}
      </div>

      <div style={{ marginTop: 10, fontSize: 11, color: '#bbb' }}>
        Prediction based on graph flow efficiency + player performance profiles
      </div>
    </div>
  )
}