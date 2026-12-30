import React, { useEffect, useState } from 'react'
import { BarChart3, CheckCircle2, Clock3, ListTodo, Plus, Trash2, TrendingUp, Zap } from 'lucide-react'
import { starterTasks } from '../../data/platformData'
import { NoticeBanner, StatusPill } from '../../components/ui/Primitives'
import { ExecutionChart } from '../../components/ai/ExecutionChart'
import { useAuth } from '../../context/AuthContext'
import { analyticsApi, tasksApi } from '../../lib/api'

export function TasksView() {
  const { isAuthenticated, token, initializing } = useAuth()
  const [tasks, setTasks] = useState(() => token ? [] : starterTasks)
  const [filter, setFilter] = useState('All')
  const [notice, setNotice] = useState('')
  const [noticeTone, setNoticeTone] = useState('success')
  const [newTitle, setNewTitle] = useState('')
  const [loading, setLoading] = useState(() => Boolean(token && initializing))
  const [saving, setSaving] = useState(false)
  const [updatingTaskId, setUpdatingTaskId] = useState(null)
  const [deletingTaskId, setDeletingTaskId] = useState(null)

  const showNotice = (message, tone = 'success') => {
    setNoticeTone(tone)
    setNotice(message)
  }

  const mapTask = task => ({
    id: task.id,
    title: task.title,
    agent: task.agent || 'Unassigned',
    priority: task.priority || 'Medium',
    status: task.status || 'Todo',
    due: task.due || 'No due date',
  })

  useEffect(() => {
    if (initializing) return
    if (!isAuthenticated || !token) {
      setTasks(starterTasks)
      setLoading(false)
      return
    }
    let active = true
    setTasks([])
    setLoading(true)
    tasksApi.list(token)
      .then(rows => {
        if (!active) return
        if (!Array.isArray(rows)) {
          showNotice('agent-api returned an invalid tasks response.', 'error')
          return
        }
        setTasks(rows.map(mapTask))
      })
      .catch(err => { if (active) showNotice(err.message || 'Could not load tasks from agent-api.', 'error') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [initializing, isAuthenticated, token])

  const shown = filter === 'All' ? tasks : tasks.filter(t => t.status === filter)

  const toggleDone = async task => {
    const status = task.status === 'Completed' ? 'Todo' : 'Completed'
    if (isAuthenticated && token) {
      setUpdatingTaskId(task.id)
      try {
        const updated = await tasksApi.update(task.id, { status }, token)
        const mapped = updated ? mapTask(updated) : { ...task, status }
        setTasks(curr => curr.map(item => item.id === task.id ? mapped : item))
        showNotice(`Task "${task.title}" updated in agent-api.`)
      } catch (err) {
        showNotice(err.message || 'Could not update task.', 'error')
      } finally {
        setUpdatingTaskId(null)
      }
      return
    }
    setTasks(curr => curr.map(item => item.id === task.id ? { ...item, status } : item))
  }

  const addTask = async e => {
    e.preventDefault()
    if (!newTitle.trim()) return
    const task = { title: newTitle.trim(), agent: 'AI Receptionist', priority: 'Medium', status: 'Todo', due: 'Today' }
    setSaving(true)
    try {
      const created = isAuthenticated && token
        ? await tasksApi.create(task, token)
        : { ...task, id: `t-${Date.now()}` }
      if (created?.id === undefined || created?.id === null || created.id === '') {
        throw new Error('agent-api did not return the saved task ID.')
      }
      setTasks(curr => [mapTask(created), ...curr])
      setNewTitle('')
      showNotice(`Task assigned to ${created.agent || task.agent}${isAuthenticated ? ' and saved to agent-api' : ''}.`)
    } catch (err) {
      showNotice(err.message || 'Could not create task.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const deleteTask = async task => {
    if (isAuthenticated && token) {
      setDeletingTaskId(task.id)
      try {
        await tasksApi.remove(task.id, token)
        setTasks(curr => curr.filter(item => item.id !== task.id))
        showNotice(`Task "${task.title}" deleted.`)
      } catch (err) {
        showNotice(err.message || 'Could not delete task.', 'error')
      } finally {
        setDeletingTaskId(null)
      }
      return
    }
    setTasks(curr => curr.filter(item => item.id !== task.id))
  }

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <NoticeBanner tone={noticeTone} message={notice} onDismiss={() => setNotice('')} />

      <div className="db-kpi-grid four">
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Total Tasks</span><span className="db-kpi-icon tone-purple"><ListTodo size={16} /></span></div><div className="db-kpi-value">{tasks.length}</div><div className="db-kpi-delta">Across all agents</div></article>
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Needs Review</span><span className="db-kpi-icon tone-orange"><Clock3 size={16} /></span></div><div className="db-kpi-value">{tasks.filter(t => t.status === 'Review').length}</div><div className="db-kpi-delta">Awaiting approval</div></article>
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Running</span><span className="db-kpi-icon tone-blue"><Zap size={16} /></span></div><div className="db-kpi-value">{tasks.filter(t => t.status === 'Running').length}</div><div className="db-kpi-delta">Active execution</div></article>
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Completed</span><span className="db-kpi-icon tone-green"><CheckCircle2 size={16} /></span></div><div className="db-kpi-value">{tasks.filter(t => t.status === 'Completed').length}</div><div className="db-kpi-delta">Verified outputs</div></article>
      </div>

      <form className="wf-panel db-panel-pad" onSubmit={addTask} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <input className="wf-input" style={{ flex: '1 1 260px' }} value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="Assign a new task to your AI workforce..." />
        <button type="submit" className="btn btn-primary" disabled={!newTitle.trim() || saving}><Plus size={15} /> {saving ? 'Saving...' : 'Add Task'}</button>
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
              {loading ? (
                <tr><td colSpan="6">Loading tasks...</td></tr>
              ) : shown.map(t => (
                <tr key={t.id}>
                  <td><strong style={{ color: 'var(--color-heading)', textDecoration: t.status === 'Completed' ? 'line-through' : 'none', opacity: t.status === 'Completed' ? 0.65 : 1 }}>{t.title}</strong></td>
                  <td>{t.agent}</td>
                  <td><span className={`chip tone-${t.priority === 'High' ? 'red' : t.priority === 'Medium' ? 'orange' : 'blue'}`}>{t.priority}</span></td>
                  <td><StatusPill status={t.status} /></td>
                  <td style={{ color: 'var(--color-muted)' }}>{t.due}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 5 }}>
                      <button type="button" className="btn btn-secondary btn-xs" disabled={updatingTaskId === t.id || deletingTaskId === t.id} onClick={() => toggleDone(t)}>{updatingTaskId === t.id ? 'Saving...' : t.status === 'Completed' ? 'Reopen' : 'Mark Done'}</button>
                      <button type="button" className="icon-btn sm" disabled={deletingTaskId === t.id || updatingTaskId === t.id} aria-label={`Delete ${t.title}`} onClick={() => deleteTask(t)}><Trash2 size={13} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && shown.length === 0 && <tr><td colSpan="6">No tasks found.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export function AnalyticsView() {
  const { isAuthenticated, token, initializing } = useAuth()
  const [range, setRange] = useState('30d')
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(() => Boolean(token && initializing))
  const [notice, setNotice] = useState('')
  const [noticeTone, setNoticeTone] = useState('info')

  useEffect(() => {
    if (initializing) return
    if (!isAuthenticated || !token) {
      setReport(null)
      setLoading(false)
      return
    }

    let active = true
    setReport(null)
    setLoading(true)
    setNotice('')
    analyticsApi.report(range, token)
      .then(data => {
        if (!active) return
        if (!data?.metrics || !Array.isArray(data.trend) || !Array.isArray(data.breakdown)) {
          throw new Error('agent-api returned an invalid analytics report.')
        }
        setReport(data)
        setNoticeTone('success')
      })
      .catch(err => {
        if (active) {
          setNoticeTone('error')
          setNotice(err.message || 'Could not load analytics from agent-api.')
        }
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [initializing, isAuthenticated, token, range])

  const metrics = report?.metrics
  const trendData = report?.trend && {
    labels: report.trend.map(point => new Date(`${point.date}T00:00:00Z`).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    })),
    success: report.trend.map(point => point.succeeded),
    failed: report.trend.map(point => point.failed),
    review: report.trend.map(point => point.needs_review),
  }
  const maxRuns = Math.max(1, ...(report?.breakdown || []).map(item => item.runs))

  const exportReport = () => {
    if (!report) return
    const escapeCsv = value => {
      const text = String(value ?? '')
      const safe = /^[\t\r ]*[=+\-@]/.test(text) ? `'${text}` : text
      return `"${safe.replace(/"/g, '""')}"`
    }
    const rows = [
      ['Range', range],
      ['Total runs', metrics.total_runs],
      ['Success rate (%)', metrics.success_rate],
      ['Average duration (ms)', metrics.avg_duration_ms],
      ['Total tokens', metrics.total_tokens],
      [],
      ['Kind', 'Name', 'Runs', 'Succeeded', 'Failed', 'Needs review', 'Success rate (%)', 'Tokens', 'Average duration (ms)'],
      ...report.breakdown.map(item => [
        item.kind,
        item.name,
        item.runs,
        item.succeeded,
        item.failed,
        item.needs_review,
        item.success_rate,
        item.total_tokens,
        item.avg_duration_ms,
      ]),
    ]
    const csv = rows.map(row => row.map(escapeCsv).join(',')).join('\r\n')
    const url = window.URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `workforce-analytics-${range}.csv`
    link.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div className="db-kpi-grid four">
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Execution Runs</span><span className="db-kpi-icon tone-purple"><Zap size={16} /></span></div><div className="db-kpi-value">{metrics ? metrics.total_runs.toLocaleString() : loading ? '…' : '—'}</div><div className="db-kpi-delta">{metrics?.run_change_percent == null ? 'No previous-period baseline' : `${metrics.run_change_percent > 0 ? '+' : ''}${metrics.run_change_percent}% vs prior period`}</div></article>
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Success Rate</span><span className="db-kpi-icon tone-green"><CheckCircle2 size={16} /></span></div><div className="db-kpi-value">{metrics ? `${metrics.success_rate}%` : loading ? '…' : '—'}</div><div className="db-kpi-delta">{metrics ? `${metrics.succeeded} succeeded · ${metrics.failed} failed` : 'Organization execution logs'}</div></article>
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Average Duration</span><span className="db-kpi-icon tone-cyan"><Clock3 size={16} /></span></div><div className="db-kpi-value">{metrics ? `${(metrics.avg_duration_ms / 1000).toFixed(2)}s` : loading ? '…' : '—'}</div><div className="db-kpi-delta">Across selected period</div></article>
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Total Tokens</span><span className="db-kpi-icon tone-orange"><BarChart3 size={16} /></span></div><div className="db-kpi-value">{metrics ? metrics.total_tokens.toLocaleString() : loading ? '…' : '—'}</div><div className="db-kpi-delta"><span className="pos">{metrics ? `${metrics.needs_review} needs review` : ''}</span> {metrics ? 'in selected period' : 'Usage recorded by agents'}</div></article>
      </div>

      <NoticeBanner tone={noticeTone} message={notice} onDismiss={() => setNotice('')} />

      <section className="wf-panel db-panel-pad">
        <div className="wf-panel-head">
          <div><h2>Execution Performance Trend</h2><p>Actual agent and workflow runs compared with the previous period.</p></div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <select className="wf-select" style={{ width: 'auto', minHeight: 34 }} value={range} onChange={e => setRange(e.target.value)}>
              <option value="7d">Last 7 Days</option><option value="30d">Last 30 Days</option><option value="90d">Last 90 Days</option>
            </select>
            <button type="button" className="btn btn-secondary btn-sm" onClick={exportReport} disabled={!report || loading}>Download CSV</button>
          </div>
        </div>
        <div className="chart-legend-row" style={{ marginBottom: 8 }}>
          <span><i style={{ background: '#635BFF' }} />Succeeded</span>
          <span><i style={{ background: '#DC2626' }} />Failed</span>
          <span><i style={{ background: '#F59E0B' }} />Human Review</span>
        </div>
        {trendData
          ? <ExecutionChart range={range === '7d' ? 'Last 7 Days' : range === '90d' ? 'Last 90 Days' : 'Last 30 Days'} height={260} chartData={trendData} />
          : <div style={{ minHeight: 260, display: 'grid', placeItems: 'center', color: 'var(--color-muted)', fontSize: 13 }}>{loading ? 'Loading analytics...' : isAuthenticated ? 'Analytics data is unavailable.' : 'Sign in to load organization analytics.'}</div>}
      </section>

      <section className="wf-panel db-panel-pad">
        <div className="wf-panel-head"><div><h2>Agent & Workflow Report</h2><p>Run volume, outcomes, tokens, and duration by automation.</p></div></div>
        <div style={{ display: 'grid', gap: 16 }}>
          {report?.breakdown.map(item => (
            <div key={`${item.kind}-${item.name}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13.5, gap: 10, flexWrap: 'wrap' }}>
                <strong style={{ color: 'var(--color-heading)' }}>{item.name} <small style={{ color: 'var(--color-muted)', fontWeight: 400 }}>· {item.kind}</small></strong>
                <span style={{ color: 'var(--color-body)' }}>{item.runs} runs · <b style={{ color: 'var(--color-success-text)' }}>{item.success_rate}% success</b> · {item.total_tokens.toLocaleString()} tokens · {(item.avg_duration_ms / 1000).toFixed(2)}s avg</span>
              </div>
              <div className="billing-bar"><i style={{ width: `${Math.max(3, item.runs / maxRuns * 100)}%` }} /></div>
            </div>
          ))}
          {!loading && report?.breakdown.length === 0 && <p style={{ color: 'var(--color-muted)', fontSize: 13 }}>No agent or workflow executions were recorded in this period.</p>}
          {!loading && !report && !isAuthenticated && <p style={{ color: 'var(--color-muted)', fontSize: 13 }}>Sign in to see report data for your workspace.</p>}
        </div>
      </section>

      <div className="wf-proto-note"><TrendingUp size={15} /><span><strong>Report scope:</strong> metrics are calculated from organization execution logs. Time saved, monetary ROI, and department attribution are not estimated because those inputs are not currently recorded by agent-api.</span></div>
    </div>
  )
}
