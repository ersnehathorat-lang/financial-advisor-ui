import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, BarChart, Bar, ResponsiveContainer } from 'recharts'

const fmt = (n) => {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)} Cr`
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`
  return `₹${Math.round(n).toLocaleString('en-IN')}`
}

const s = {
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: 20 },
  metricCard: { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, padding: '14px 16px' },
  metricLabel: { fontSize: 11, fontWeight: 600, color: '#6c757d', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 4 },
  metricValue: { fontSize: 20, fontWeight: 600, color: '#003636' },
  metricSub: { fontSize: 11, color: '#adb5bd', marginTop: 2 },
  card: { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, marginBottom: 16, overflow: 'hidden' },
  cardHeader: { padding: '14px 20px', borderBottom: '1px solid #e2e8f0' },
  cardTitle: { fontSize: 14, fontWeight: 600, color: '#003636' },
  cardBody: { padding: '16px 20px' },
  goalRow: (achievable) => ({
    display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr auto',
    gap: 12, padding: '12px 0', borderBottom: '1px solid #f1f3f5', alignItems: 'center',
    background: achievable ? 'transparent' : '#fffbf5'
  }),
  goalLabel: { fontSize: 13, fontWeight: 500, color: '#343a40' },
  goalSub: { fontSize: 11, color: '#6c757d' },
  amountGreen: { fontSize: 13, fontWeight: 600, color: '#0f6e56' },
  amountRed: { fontSize: 13, fontWeight: 600, color: '#a32d2d' },
  badge: (ok) => ({ display: 'inline-block', fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 20, background: ok ? '#e1f5ee' : '#faeeda', color: ok ? '#0f6e56' : '#854f0b' }),
  rec: { fontSize: 11, color: '#6c757d', marginTop: 2 },
  sipRow: { display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1.5fr', gap: 12, padding: '10px 0', borderBottom: '1px solid #f1f3f5', alignItems: 'start' },
  fundName: { fontSize: 13, fontWeight: 500, color: '#343a40' },
  fundType: { fontSize: 11, color: '#6c757d' },
  riskBadge: (risk) => {
    const colors = { Low: ['#e1f5ee', '#0f6e56'], Moderate: ['#e6f1fb', '#185fa5'], 'Moderate-High': ['#faeeda', '#854f0b'], High: ['#fcebeb', '#a32d2d'] }
    const [bg, color] = colors[risk] || ['#f1f3f5', '#6c757d']
    return { display: 'inline-block', fontSize: 11, padding: '2px 8px', borderRadius: 20, background: bg, color, fontWeight: 600 }
  },
  adviceBox: { background: '#f8f9fa', border: '1px solid #e2e8f0', borderRadius: 10, padding: '14px 16px', fontSize: 13, color: '#343a40', lineHeight: 1.7, whiteSpace: 'pre-wrap' },
  summaryBox: { background: '#e1f5ee', borderRadius: 10, padding: '12px 16px', marginBottom: 16, fontSize: 13, color: '#0f6e56', fontWeight: 500 }
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, padding: '10px 14px', fontSize: 12 }}>
      <div style={{ fontWeight: 600, marginBottom: 6, color: '#003636' }}>Year {label}</div>
      {payload.map(p => (
        <div key={p.name} style={{ color: p.color, marginBottom: 2 }}>{p.name}: {fmt(p.value)}</div>
      ))}
    </div>
  )
}

export default function ProjectionDashboard({ data }) {
  if (!data) return null

  const maxYear = data.yearlyBreakdown?.length || 0
  const lastYear = data.yearlyBreakdown?.[maxYear - 1]

  // Downsample yearly data for chart readability
  const chartData = data.yearlyBreakdown?.filter((_, i) => i % 2 === 0 || i === maxYear - 1).map(y => ({
    year: y.calendarYear || y.year,
    'SIP Corpus': Math.round(y.sIPCorpus || y.sipCorpus || 0),
    'FD Corpus': Math.round(y.fDCorpus || y.fdCorpus || 0),
    'Lumpsum Corpus': Math.round(y.lumpsumCorpus || 0),
    'Total': Math.round(y.totalCorpus || 0),
    'Invested': Math.round(y.totalInvested || 0),
  })) || []

  const goalsData = data.goalProjections?.map(g => ({
    name: g.goalName,
    Target: Math.round(g.inflationAdjustedTarget || g.targetAmount),
    Projected: Math.round(g.projectedCorpusAtGoal)
  })) || []

  return (
    <div>
      {data.summary && <div style={s.summaryBox}>{data.summary}</div>}

      {/* SUMMARY METRICS */}
      <div style={s.grid}>
        <div style={s.metricCard}>
          <div style={s.metricLabel}>Total Projected</div>
          <div style={s.metricValue}>{fmt(data.totalProjectedCorpus || 0)}</div>
          <div style={s.metricSub}>at end of plan</div>
        </div>
        <div style={s.metricCard}>
          <div style={s.metricLabel}>Monthly SIPs</div>
          <div style={s.metricValue}>{fmt(data.totalMonthlyInvestment || 0)}</div>
          <div style={s.metricSub}>per month</div>
        </div>
        <div style={{ ...s.metricCard, borderLeft: `3px solid ${(data.monthlySurplus || 0) >= 0 ? '#1d9e75' : '#a32d2d'}` }}>
          <div style={s.metricLabel}>Monthly Surplus</div>
          <div style={{ ...s.metricValue, color: (data.monthlySurplus || 0) >= 0 ? '#0f6e56' : '#a32d2d' }}>{fmt(Math.abs(data.monthlySurplus || 0))}</div>
          <div style={s.metricSub}>{(data.monthlySurplus || 0) >= 0 ? 'available to invest' : 'over-invested'}</div>
        </div>
        <div style={s.metricCard}>
          <div style={s.metricLabel}>Current Invested</div>
          <div style={s.metricValue}>{fmt(data.totalCurrentInvestment || 0)}</div>
          <div style={s.metricSub}>lumpsum + FDs</div>
        </div>
      </div>

      {/* CORPUS GROWTH CHART */}
      {chartData.length > 0 && (
        <div style={s.card}>
          <div style={s.cardHeader}><span style={s.cardTitle}>Corpus growth over time</span></div>
          <div style={{ ...s.cardBody, paddingTop: 12 }}>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="gSIP" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1d9e75" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#1d9e75" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gFD" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#185fa5" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#185fa5" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gLump" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f56e40" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f56e40" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f3f5" />
                <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#adb5bd' }} />
                <YAxis tickFormatter={v => v >= 10000000 ? `${(v / 10000000).toFixed(1)}Cr` : `${(v / 100000).toFixed(0)}L`} tick={{ fontSize: 11, fill: '#adb5bd' }} width={55} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area type="monotone" dataKey="SIP Corpus" stackId="1" stroke="#1d9e75" fill="url(#gSIP)" strokeWidth={2} />
                <Area type="monotone" dataKey="FD Corpus" stackId="1" stroke="#185fa5" fill="url(#gFD)" strokeWidth={2} />
                <Area type="monotone" dataKey="Lumpsum Corpus" stackId="1" stroke="#f56e40" fill="url(#gLump)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* GOAL PROJECTIONS */}
      {data.goalProjections?.length > 0 && (
        <div style={s.card}>
          <div style={s.cardHeader}><span style={s.cardTitle}>Goal projections (inflation-adjusted)</span></div>
          <div style={s.cardBody}>
            {goalsData.length > 0 && (
              <div style={{ marginBottom: 20 }}>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={goalsData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f3f5" horizontal={false} />
                    <XAxis type="number" tickFormatter={v => v >= 10000000 ? `${(v / 10000000).toFixed(1)}Cr` : `${(v / 100000).toFixed(0)}L`} tick={{ fontSize: 11, fill: '#adb5bd' }} />
                    <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 11, fill: '#343a40' }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar dataKey="Target" fill="#e2e8f0" radius={[0, 4, 4, 0]} />
                    <Bar dataKey="Projected" fill="#1d9e75" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: 8, padding: '0 0 8px', borderBottom: '1px solid #e2e8f0', marginBottom: 4 }}>
              {['Goal', 'Inflation-adj. Target', 'Projected', 'Status'].map(h => <div key={h} style={{ fontSize: 11, fontWeight: 600, color: '#6c757d', textTransform: 'uppercase' }}>{h}</div>)}
            </div>
            {data.goalProjections.map((g, i) => (
              <div key={i} style={s.goalRow(g.isAchievable)}>
                <div>
                  <div style={s.goalLabel}>{g.goalName}</div>
                  <div style={s.goalSub}>{g.goalType} · {g.yearsToGoal} years</div>
                  <div style={s.rec}>{g.recommendation}</div>
                </div>
                <div style={{ fontSize: 13, color: '#343a40' }}>{fmt(g.inflationAdjustedTarget)}</div>
                <div>
                  <div style={g.isAchievable ? s.amountGreen : s.amountRed}>{fmt(g.projectedCorpusAtGoal)}</div>
                  {!g.isAchievable && <div style={{ fontSize: 11, color: '#a32d2d' }}>Gap: {fmt(Math.abs(g.gap))}</div>}
                </div>
                <div><span style={s.badge(g.isAchievable)}>{g.isAchievable ? 'On Track' : 'Gap'}</span></div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUGGESTED SIPs */}
      {data.suggestedSIPs?.length > 0 && (
        <div style={s.card}>
          <div style={s.cardHeader}><span style={s.cardTitle}>Suggested additional SIPs for your surplus</span></div>
          <div style={s.cardBody}>
            {data.suggestedSIPs.map((f, i) => (
              <div key={i} style={s.sipRow}>
                <div>
                  <div style={s.fundName}>{f.fundName}</div>
                  <div style={s.fundType}>{f.fundType} · {f.category}</div>
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#003636' }}>{f.expectedCAGR}% CAGR</div>
                  <span style={s.riskBadge(f.riskLevel)}>{f.riskLevel}</span>
                </div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#1d9e75' }}>{fmt(f.suggestedMonthlyAmount)}/mo</div>
                <div style={{ fontSize: 12, color: '#6c757d', lineHeight: 1.5 }}>{f.whyRecommended}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AI ADVICE */}
      {data.aiAdvice && (
        <div style={s.card}>
          <div style={s.cardHeader}><span style={s.cardTitle}>AI financial advice</span></div>
          <div style={s.cardBody}>
            <div style={s.adviceBox}>{data.aiAdvice}</div>
          </div>
        </div>
      )}
    </div>
  )
}
