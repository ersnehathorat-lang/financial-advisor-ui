import { useState } from 'react'

const styles = {
  card: { background: '#fff', borderRadius: 14, border: '1px solid #e2e8f0', marginBottom: 16, overflow: 'hidden' },
  cardHeader: { padding: '14px 20px', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  cardTitle: { fontSize: 14, fontWeight: 600, color: '#003636' },
  cardBody: { padding: '16px 20px' },
  row: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 },
  row3: { display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 12, marginBottom: 12 },
  row4: { display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: 10, marginBottom: 10, alignItems: 'end' },
  label: { display: 'block', fontSize: 11, fontWeight: 600, color: '#6c757d', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.04em' },
  input: { width: '100%', padding: '8px 10px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 13, color: '#343a40', outline: 'none' },
  addBtn: { background: '#e1f5ee', color: '#0f6e56', border: 'none', borderRadius: 8, padding: '7px 14px', fontSize: 12, fontWeight: 600, cursor: 'pointer' },
  removeBtn: { background: '#fcebeb', color: '#a32d2d', border: 'none', borderRadius: 6, padding: '6px 10px', fontSize: 12, cursor: 'pointer', whiteSpace: 'nowrap' },
  submitBtn: { background: '#003636', color: '#fff', border: 'none', borderRadius: 10, padding: '12px 32px', fontSize: 15, fontWeight: 600, cursor: 'pointer', width: '100%', marginTop: 8 },
  loadSampleBtn: { background: '#f1f3f5', color: '#343a40', border: 'none', borderRadius: 10, padding: '10px 20px', fontSize: 13, fontWeight: 500, cursor: 'pointer', marginBottom: 16, width: '100%' },
  tag: (color) => ({ display: 'inline-block', fontSize: 11, padding: '2px 8px', borderRadius: 20, background: color === 'green' ? '#e1f5ee' : color === 'blue' ? '#e6f1fb' : '#faeeda', color: color === 'green' ? '#0f6e56' : color === 'blue' ? '#185fa5' : '#854f0b', fontWeight: 600, marginLeft: 8 })
}

const emptyField = (defaults = {}) => ({ id: Date.now() + Math.random(), ...defaults })

const defaultSIP = () => emptyField({ fundName: '', fundType: 'Equity', monthlyAmount: '', expectedCAGR: 14, tenureYears: 15 })
const defaultFD = () => emptyField({ bankName: '', principal: '', interestRatePercent: 7.5, tenureYears: 5 })
const defaultLumpsum = () => emptyField({ fundName: '', fundType: 'Equity', amount: '', expectedCAGR: 14, tenureYears: 12 })
const defaultGoal = () => emptyField({ goalName: '', goalType: 'Education', targetAmountINR: '', yearsToGoal: '', inflationRatePercent: 6 })

export default function InputForm({ onSubmit, onLoadSample, loading }) {
  const [profile, setProfile] = useState({ userName: '', currentAge: '', retirementTargetAge: 47, monthlyIncomeINR: '', monthlyExpensesINR: '' })
  const [sips, setSIPs] = useState([defaultSIP()])
  const [fds, setFDs] = useState([defaultFD()])
  const [lumpsums, setLumpsums] = useState([defaultLumpsum()])
  const [goals, setGoals] = useState([defaultGoal()])

  const updateList = (setter, id, field, value) =>
    setter(prev => prev.map(item => item.id === id ? { ...item, [field]: value } : item))

  const removeItem = (setter, id) => setter(prev => prev.filter(item => item.id !== id))

  const handleSubmit = (e) => {
    e.preventDefault()
    const payload = {
      userName: profile.userName || 'User',
      currentAge: parseInt(profile.currentAge) || 30,
      retirementTargetAge: parseInt(profile.retirementTargetAge) || 47,
      monthlyIncomeINR: parseFloat(profile.monthlyIncomeINR) || 0,
      monthlyExpensesINR: parseFloat(profile.monthlyExpensesINR) || 0,
      sIPs: sips.filter(s => s.fundName && s.monthlyAmount).map(s => ({
        fundName: s.fundName, fundType: s.fundType,
        monthlyAmount: parseFloat(s.monthlyAmount), expectedCAGR: parseFloat(s.expectedCAGR), tenureYears: parseInt(s.tenureYears)
      })),
      fDs: fds.filter(f => f.bankName && f.principal).map(f => ({
        bankName: f.bankName, principal: parseFloat(f.principal),
        interestRatePercent: parseFloat(f.interestRatePercent), tenureYears: parseInt(f.tenureYears)
      })),
      lumpsums: lumpsums.filter(l => l.fundName && l.amount).map(l => ({
        fundName: l.fundName, fundType: l.fundType,
        amount: parseFloat(l.amount), expectedCAGR: parseFloat(l.expectedCAGR), tenureYears: parseInt(l.tenureYears)
      })),
      goals: goals.filter(g => g.goalName && g.targetAmountINR).map(g => ({
        goalName: g.goalName, goalType: g.goalType,
        targetAmountINR: parseFloat(g.targetAmountINR), yearsToGoal: parseInt(g.yearsToGoal),
        inflationRatePercent: parseFloat(g.inflationRatePercent)
      }))
    }
    onSubmit(payload)
  }

  const loadSample = async () => {
    const data = await onLoadSample()
    if (!data) return
    setProfile({ userName: data.userName, currentAge: data.currentAge, retirementTargetAge: data.retirementTargetAge, monthlyIncomeINR: data.monthlyIncomeINR, monthlyExpensesINR: data.monthlyExpensesINR })
    setSIPs(data.sIPs.map(s => ({ ...s, id: Date.now() + Math.random(), fundName: s.fundName, fundType: s.fundType, monthlyAmount: s.monthlyAmount, expectedCAGR: s.expectedCAGR, tenureYears: s.tenureYears })))
    setFDs(data.fDs.map(f => ({ ...f, id: Date.now() + Math.random(), bankName: f.bankName, principal: f.principal, interestRatePercent: f.interestRatePercent, tenureYears: f.tenureYears })))
    setLumpsums(data.lumpsums.map(l => ({ ...l, id: Date.now() + Math.random(), fundName: l.fundName, fundType: l.fundType, amount: l.amount, expectedCAGR: l.expectedCAGR, tenureYears: l.tenureYears })))
    setGoals(data.goals.map(g => ({ ...g, id: Date.now() + Math.random(), goalName: g.goalName, goalType: g.goalType, targetAmountINR: g.targetAmountINR, yearsToGoal: g.yearsToGoal, inflationRatePercent: g.inflationRatePercent })))
  }

  return (
    <form onSubmit={handleSubmit}>
      <button type="button" style={styles.loadSampleBtn} onClick={loadSample}>
        Load Sneha's Sample Data →
      </button>

      {/* PROFILE */}
      <div style={styles.card}>
        <div style={styles.cardHeader}><span style={styles.cardTitle}>Your Profile</span></div>
        <div style={styles.cardBody}>
          <div style={styles.row}>
            <div><label style={styles.label}>Name</label><input style={styles.input} value={profile.userName} onChange={e => setProfile(p => ({ ...p, userName: e.target.value }))} placeholder="Your name" /></div>
            <div><label style={styles.label}>Current Age</label><input style={styles.input} type="number" value={profile.currentAge} onChange={e => setProfile(p => ({ ...p, currentAge: e.target.value }))} placeholder="33" /></div>
          </div>
          <div style={styles.row}>
            <div><label style={styles.label}>Monthly Income (₹)</label><input style={styles.input} type="number" value={profile.monthlyIncomeINR} onChange={e => setProfile(p => ({ ...p, monthlyIncomeINR: e.target.value }))} placeholder="540000" /></div>
            <div><label style={styles.label}>Monthly Expenses (₹)</label><input style={styles.input} type="number" value={profile.monthlyExpensesINR} onChange={e => setProfile(p => ({ ...p, monthlyExpensesINR: e.target.value }))} placeholder="240000" /></div>
          </div>
          <div><label style={styles.label}>Retirement Target Age</label><input style={{ ...styles.input, width: 120 }} type="number" value={profile.retirementTargetAge} onChange={e => setProfile(p => ({ ...p, retirementTargetAge: e.target.value }))} /></div>
        </div>
      </div>

      {/* SIPs */}
      <div style={styles.card}>
        <div style={styles.cardHeader}>
          <span style={styles.cardTitle}>Monthly SIPs <span style={styles.tag('green')}>{sips.length}</span></span>
          <button type="button" style={styles.addBtn} onClick={() => setSIPs(p => [...p, defaultSIP()])}>+ Add SIP</button>
        </div>
        <div style={styles.cardBody}>
          {sips.map(sip => (
            <div key={sip.id} style={styles.row4}>
              <div><label style={styles.label}>Fund Name</label><input style={styles.input} value={sip.fundName} onChange={e => updateList(setSIPs, sip.id, 'fundName', e.target.value)} placeholder="e.g. Parag Parikh FlexiCap" /></div>
              <div><label style={styles.label}>Amount (₹/mo)</label><input style={styles.input} type="number" value={sip.monthlyAmount} onChange={e => updateList(setSIPs, sip.id, 'monthlyAmount', e.target.value)} placeholder="15000" /></div>
              <div><label style={styles.label}>CAGR %</label><input style={styles.input} type="number" value={sip.expectedCAGR} onChange={e => updateList(setSIPs, sip.id, 'expectedCAGR', e.target.value)} /></div>
              <div><label style={styles.label}>Years</label><input style={styles.input} type="number" value={sip.tenureYears} onChange={e => updateList(setSIPs, sip.id, 'tenureYears', e.target.value)} /></div>
              {sips.length > 1 && <button type="button" style={styles.removeBtn} onClick={() => removeItem(setSIPs, sip.id)}>✕</button>}
            </div>
          ))}
        </div>
      </div>

      {/* FDs */}
      <div style={styles.card}>
        <div style={styles.cardHeader}>
          <span style={styles.cardTitle}>Fixed Deposits <span style={styles.tag('blue')}>{fds.length}</span></span>
          <button type="button" style={styles.addBtn} onClick={() => setFDs(p => [...p, defaultFD()])}>+ Add FD</button>
        </div>
        <div style={styles.cardBody}>
          {fds.map(fd => (
            <div key={fd.id} style={styles.row4}>
              <div><label style={styles.label}>Bank</label><input style={styles.input} value={fd.bankName} onChange={e => updateList(setFDs, fd.id, 'bankName', e.target.value)} placeholder="SBI / HDFC" /></div>
              <div><label style={styles.label}>Principal (₹)</label><input style={styles.input} type="number" value={fd.principal} onChange={e => updateList(setFDs, fd.id, 'principal', e.target.value)} placeholder="500000" /></div>
              <div><label style={styles.label}>Rate %</label><input style={styles.input} type="number" value={fd.interestRatePercent} onChange={e => updateList(setFDs, fd.id, 'interestRatePercent', e.target.value)} /></div>
              <div><label style={styles.label}>Years</label><input style={styles.input} type="number" value={fd.tenureYears} onChange={e => updateList(setFDs, fd.id, 'tenureYears', e.target.value)} /></div>
              {fds.length > 1 && <button type="button" style={styles.removeBtn} onClick={() => removeItem(setFDs, fd.id)}>✕</button>}
            </div>
          ))}
        </div>
      </div>

      {/* LUMPSUMS */}
      <div style={styles.card}>
        <div style={styles.cardHeader}>
          <span style={styles.cardTitle}>Lumpsum Investments <span style={styles.tag('green')}>{lumpsums.length}</span></span>
          <button type="button" style={styles.addBtn} onClick={() => setLumpsums(p => [...p, defaultLumpsum()])}>+ Add Lumpsum</button>
        </div>
        <div style={styles.cardBody}>
          {lumpsums.map(l => (
            <div key={l.id} style={styles.row4}>
              <div><label style={styles.label}>Fund Name</label><input style={styles.input} value={l.fundName} onChange={e => updateList(setLumpsums, l.id, 'fundName', e.target.value)} placeholder="e.g. Mirae Asset Large & Midcap" /></div>
              <div><label style={styles.label}>Amount (₹)</label><input style={styles.input} type="number" value={l.amount} onChange={e => updateList(setLumpsums, l.id, 'amount', e.target.value)} placeholder="400000" /></div>
              <div><label style={styles.label}>CAGR %</label><input style={styles.input} type="number" value={l.expectedCAGR} onChange={e => updateList(setLumpsums, l.id, 'expectedCAGR', e.target.value)} /></div>
              <div><label style={styles.label}>Years</label><input style={styles.input} type="number" value={l.tenureYears} onChange={e => updateList(setLumpsums, l.id, 'tenureYears', e.target.value)} /></div>
              {lumpsums.length > 1 && <button type="button" style={styles.removeBtn} onClick={() => removeItem(setLumpsums, l.id)}>✕</button>}
            </div>
          ))}
        </div>
      </div>

      {/* GOALS */}
      <div style={styles.card}>
        <div style={styles.cardHeader}>
          <span style={styles.cardTitle}>Financial Goals <span style={styles.tag('amber')}>{goals.length}</span></span>
          <button type="button" style={styles.addBtn} onClick={() => setGoals(p => [...p, defaultGoal()])}>+ Add Goal</button>
        </div>
        <div style={styles.cardBody}>
          {goals.map(g => (
            <div key={g.id} style={{ ...styles.row4, gridTemplateColumns: '2fr 1fr 1fr 1fr 0.7fr auto' }}>
              <div><label style={styles.label}>Goal Name</label><input style={styles.input} value={g.goalName} onChange={e => updateList(setGoals, g.id, 'goalName', e.target.value)} placeholder="Son 1 MBBS" /></div>
              <div><label style={styles.label}>Type</label>
                <select style={styles.input} value={g.goalType} onChange={e => updateList(setGoals, g.id, 'goalType', e.target.value)}>
                  <option>Education</option><option>Retirement</option><option>Property</option><option>Emergency</option><option>Other</option>
                </select>
              </div>
              <div><label style={styles.label}>Target (₹)</label><input style={styles.input} type="number" value={g.targetAmountINR} onChange={e => updateList(setGoals, g.id, 'targetAmountINR', e.target.value)} placeholder="8000000" /></div>
              <div><label style={styles.label}>In Years</label><input style={styles.input} type="number" value={g.yearsToGoal} onChange={e => updateList(setGoals, g.id, 'yearsToGoal', e.target.value)} placeholder="12" /></div>
              <div><label style={styles.label}>Inflation %</label><input style={styles.input} type="number" value={g.inflationRatePercent} onChange={e => updateList(setGoals, g.id, 'inflationRatePercent', e.target.value)} /></div>
              {goals.length > 1 && <button type="button" style={{ ...styles.removeBtn, marginTop: 18 }} onClick={() => removeItem(setGoals, g.id)}>✕</button>}
            </div>
          ))}
        </div>
      </div>

      <button type="submit" style={styles.submitBtn} disabled={loading}>
        {loading ? 'Calculating...' : 'Calculate My Financial Plan →'}
      </button>
    </form>
  )
}
