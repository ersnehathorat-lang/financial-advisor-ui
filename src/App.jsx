import { useState } from 'react'
import InputForm from './components/InputForm'
import ProjectionDashboard from './components/ProjectionDashboard'
import { calculateProjection, getSampleInput } from './services/api'

const appStyles = {
  shell: { minHeight: '100vh', background: '#f1f3f5' },
  topbar: { background: '#003636', padding: '14px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  logo: { color: '#66e3d6', fontSize: 16, fontWeight: 600, letterSpacing: '-0.02em' },
  logosub: { color: 'rgba(255,255,255,0.5)', fontSize: 12, marginLeft: 8 },
  main: { maxWidth: 960, margin: '0 auto', padding: '24px 20px' },
  twocol: { display: 'grid', gridTemplateColumns: '380px 1fr', gap: 20, alignItems: 'start' },
  stickyLeft: { position: 'sticky', top: 20 },
  pageTitle: { fontSize: 22, fontWeight: 600, color: '#003636', marginBottom: 4 },
  pageSub: { fontSize: 14, color: '#6c757d', marginBottom: 20 },
  errorBox: { background: '#fcebeb', border: '1px solid #f7c1c1', borderRadius: 10, padding: '12px 16px', color: '#a32d2d', fontSize: 13, marginBottom: 16 },
  emptyState: { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: '48px 32px', textAlign: 'center' },
  emptyIcon: { fontSize: 40, marginBottom: 12 },
  emptyTitle: { fontSize: 16, fontWeight: 600, color: '#343a40', marginBottom: 6 },
  emptySub: { fontSize: 13, color: '#6c757d' },
  statusDot: (ok) => ({ width: 8, height: 8, borderRadius: '50%', background: ok ? '#1d9e75' : '#adb5bd', display: 'inline-block', marginRight: 6 }),
  apiStatus: { display: 'flex', alignItems: 'center', fontSize: 12, color: 'rgba(255,255,255,0.6)' }
}

export default function App() {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [apiOk, setApiOk] = useState(null)

  const handleSubmit = async (payload) => {
    setLoading(true)
    setError(null)
    try {
      const data = await calculateProjection(payload)
      setResult(data)
      setApiOk(true)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      const msg = err?.response?.data || err?.message || 'Could not reach the API. Make sure the .NET API is running on https://localhost:7001'
      setError(typeof msg === 'string' ? msg : JSON.stringify(msg))
      setApiOk(false)
    } finally {
      setLoading(false)
    }
  }

  const handleLoadSample = async () => {
    try {
      return await getSampleInput()
    } catch {
      setError('Could not load sample data. Make sure the .NET API is running.')
      return null
    }
  }

  return (
    <div style={appStyles.shell}>
      <div style={appStyles.topbar}>
        <div>
          <span style={appStyles.logo}>FinAdvisor</span>
          <span style={appStyles.logosub}>Personal Financial Planner · India</span>
        </div>
        <div style={appStyles.apiStatus}>
          <span style={appStyles.statusDot(apiOk)}></span>
          {apiOk === null ? 'API not yet called' : apiOk ? 'API connected' : 'API error'}
        </div>
      </div>

      <div style={appStyles.main}>
        <div style={appStyles.pageTitle}>Your Financial Plan</div>
        <div style={appStyles.pageSub}>Enter your investments, FDs, SIPs and goals to get projections and AI-powered advice.</div>

        {error && <div style={appStyles.errorBox}>⚠ {error}</div>}

        <div style={appStyles.twocol}>
          <div style={appStyles.stickyLeft}>
            <InputForm onSubmit={handleSubmit} onLoadSample={handleLoadSample} loading={loading} />
          </div>

          <div>
            {result ? (
              <ProjectionDashboard data={result} />
            ) : (
              <div style={appStyles.emptyState}>
                <div style={appStyles.emptyIcon}>📊</div>
                <div style={appStyles.emptyTitle}>Your projections will appear here</div>
                <div style={appStyles.emptySub}>Fill in your details on the left and click Calculate, or load Sneha's sample data to see a demo.</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
