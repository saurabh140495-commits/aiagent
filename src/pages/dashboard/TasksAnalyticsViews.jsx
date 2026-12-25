import React, { useState } from 'react'
import { BarChart3, CheckCircle2, Clock3, ListTodo, Plus, TrendingUp, Zap } from 'lucide-react'
import { starterTasks } from '../../data/platformData'
import { AnimatedCounter, NoticeBanner, StatusPill } from '../../components/ui/Primitives'
import { ExecutionChart } from '../../components/ai/ExecutionChart'

export function TasksView() {
  const [tasks, setTasks] = useState(starterTasks)
  const [filter, setFilter] = useState('All')
  const [notice, setNotice] = useState('')
  const [newTitle, setNewTitle] = useState('')

  const shown = filter === 'All' ? tasks : tasks.filter(t => t.status === filter)
  const toggleDone = id => setTasks(curr => curr.map(t => t.id === id ? { ...t, status: t.status === 'Completed' ? 'Todo' : 'Completed' } : t))
  const addTask = e => {
    e.preventDefault()
    if (!newTitle.trim()) return
    setTasks(curr => [{ id: `t-${Date.now()}`, title: newTitle.trim(), agent: 'AI Receptionist', priority: 'Medium', status: 'Todo', due: 'Today' }, ...curr])
    setNewTitle('')
    setNotice('Task assigned to AI Receptionist.')
  }

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <NoticeBanner tone="success" message={notice} onDismiss={() => setNotice('')} />

      <div className="db-kpi-grid four">
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Total Tasks</span><span className="db-kpi-icon tone-purple"><ListTodo size={16} /></span></div><div className="db-kpi-value">{tasks.length}</div><div className="db-kpi-delta">Across all agents</div></article>
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Needs Review</span><span className="db-kpi-icon tone-orange"><Clock3 size={16} /></span></div><div className="db-kpi-value">{tasks.filter(t => t.status === 'Review').length}</div><div className="db-kpi-delta">Awaiting approval</div></article>
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Running</span><span className="db-kpi-icon tone-blue"><Zap size={16} /></span></div><div className="db-kpi-value">{tasks.filter(t => t.status === 'Running').length}</div><div className="db-kpi-delta">Active execution</div></article>
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Completed</span><span className="db-kpi-icon tone-green"><CheckCircle2 size={16} /></span></div><div className="db-kpi-value">{tasks.filter(t => t.status === 'Completed').length}</div><div className="db-kpi-delta">Verified outputs</div></article>
      </div>

      <form className="wf-panel db-panel-pad" onSubmit={addTask} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <input className="wf-input" style={{ flex: '1 1 260px' }} value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="Assign a new task to your AI workforce..." />
        <button type="submit" className="btn btn-primary" disabled={!newTitle.trim()}><Plus size={15} /> Add Task</button>
      </form>

      <section className="wf-panel" style={{ overflow: 'hidden' }}>
        <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--color-border-subtle)' }}>
          <div className="wf-filter-pills">
            {['All', 'Review', 'Running', 'Todo', 'Completed'].map(s => (
              <button key={s} type="button" className={filter === s ? 'selected' : ''} onClick={() => setFilter(s)}>{s}</button>
            ))}
          </div>
        </div>
        <div className="wf-table-wrap">
          <table className="wf-table">
            <thead><tr><th>Task</th><th>Assigned Agent</th><th>Priority</th><th>Status</th><th>Due</th><th /></tr></thead>
            <tbody>
              {shown.map(t => (
                <tr key={t.id}>
                  <td><strong style={{ color: 'var(--color-heading)', textDecoration: t.status === 'Completed' ? 'line-through' : 'none', opacity: t.status === 'Completed' ? 0.65 : 1 }}>{t.title}</strong></td>
                  <td>{t.agent}</td>
                  <td><span className={`chip tone-${t.priority === 'High' ? 'red' : t.priority === 'Medium' ? 'orange' : 'blue'}`}>{t.priority}</span></td>
                  <td><StatusPill status={t.status} /></td>
                  <td style={{ color: 'var(--color-muted)' }}>{t.due}</td>
                  <td><button type="button" className="btn btn-secondary btn-xs" onClick={() => toggleDone(t.id)}>{t.status === 'Completed' ? 'Reopen' : 'Mark Done'}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export function AnalyticsView() {
  const [range, setRange] = useState('Last 30 Days')
  const departments = [
    ['Customer Support', 842, '98.8%', '42h saved', 86],
    ['Sales & Pipeline', 514, '95.4%', '28h saved', 68],
    ['Finance & Ops', 392, '97.2%', '35h saved', 74],
    ['Human Resources', 218, '99.1%', '19h saved', 52],
  ]

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div className="db-kpi-grid four">
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Tasks Automated</span><span className="db-kpi-icon tone-purple"><Zap size={16} /></span></div><div className="db-kpi-value"><AnimatedCounter value={1966} /></div><div className="db-kpi-delta"><span className="pos">↗ 22%</span> vs prior period</div></article>
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Hours Saved</span><span className="db-kpi-icon tone-green"><Clock3 size={16} /></span></div><div className="db-kpi-value"><AnimatedCounter value={124} suffix="h" /></div><div className="db-kpi-delta">Estimated team time</div></article>
        <article className="db-kpi-card"><div className="db-kpi-top"><span>ROI Efficiency</span><span className="db-kpi-icon tone-cyan"><TrendingUp size={16} /></span></div><div className="db-kpi-value"><AnimatedCounter value={4.6} decimals={1} suffix="x" /></div><div className="db-kpi-delta">Automation return</div></article>
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Cost / 1K Runs</span><span className="db-kpi-icon tone-orange"><BarChart3 size={16} /></span></div><div className="db-kpi-value"><AnimatedCounter value={3.85} prefix="$" decimals={2} /></div><div className="db-kpi-delta"><span className="pos">↘ 11%</span> optimized</div></article>
      </div>

      <section className="wf-panel db-panel-pad">
        <div className="wf-panel-head">
          <div><h2>Execution Performance Trend</h2><p>Compare successful, failed, and human-reviewed runs over time.</p></div>
          <select className="wf-select" style={{ width: 'auto', minHeight: 34 }} value={range} onChange={e => setRange(e.target.value)}>
            <option>Last 7 Days</option><option>Last 30 Days</option><option>Last 90 Days</option>
          </select>
        </div>
        <div className="chart-legend-row" style={{ marginBottom: 8 }}>
          <span><i style={{ background: '#635BFF' }} />Succeeded</span>
          <span><i style={{ background: '#DC2626' }} />Failed</span>
          <span><i style={{ background: '#F59E0B' }} />Human Review</span>
        </div>
        <ExecutionChart range={range} height={260} />
      </section>

      <section className="wf-panel db-panel-pad">
        <div className="wf-panel-head"><div><h2>Department Impact Report</h2><p>Automation volume and time savings by business team.</p></div></div>
        <div style={{ display: 'grid', gap: 16 }}>
          {departments.map(([name, runs, rate, saved, pct]) => (
            <div key={name}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13.5, gap: 10, flexWrap: 'wrap' }}>
                <strong style={{ color: 'var(--color-heading)' }}>{name}</strong>
                <span style={{ color: 'var(--color-body)' }}>{runs} runs · <b style={{ color: 'var(--color-success-text)' }}>{rate}</b> · {saved}</span>
              </div>
              <div className="billing-bar"><i style={{ width: `${pct}%` }} /></div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
