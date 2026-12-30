import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Activity, ArrowRight, BarChart3, Bot, CircleAlert, CircleCheck,
  Clock3, ListTodo, Plus, Workflow
} from 'lucide-react'
import { AnimatedCounter, NoticeBanner, StatusPill } from '../../components/ui/Primitives'
import { ExecutionChart } from '../../components/ai/ExecutionChart'
import { useAuth } from '../../context/AuthContext'
import { analyticsApi, overviewApi } from '../../lib/api'

const DEMO_OVERVIEW = {
  agents: { total: 17, active: 10 },
  workflows: { total: 8, active: 5 },
  tasks: { total: 28, open: 8, completed: 20 },
  executions: { total_runs: 1420, succeeded: 1367, failed: 30, needs_review: 23, success_rate: 96.3 },
  activity: [180, 240, 210, 310, 345, 290, 360].map((succeeded, index) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - index))
    return {
      date: date.toISOString().slice(0, 10),
      succeeded,
      failed: [48, 36, 42, 28, 22, 30, 18][index],
      needs_review: [24, 30, 22, 18, 20, 16, 14][index],
    }
  }),
  recent_executions: [
    { id: 'demo-1', name: 'Invoice Processing Automation', kind: 'Workflow', state: 'Succeeded', created_at: new Date(Date.now() - 2 * 60000).toISOString() },
    { id: 'demo-2', name: 'Employee Onboarding Flow', kind: 'Workflow', state: 'Needs review', created_at: new Date(Date.now() - 15 * 60000).toISOString() },
    { id: 'demo-3', name: 'Customer Support Agent', kind: 'AI Agent', state: 'Succeeded', created_at: new Date(Date.now() - 60 * 60000).toISOString() },
    { id: 'demo-4', name: 'Contract Analysis Workflow', kind: 'Workflow', state: 'Failed', created_at: new Date(Date.now() - 2 * 3600000).toISOString() },
  ],
  top_workflows: [
    { name: 'Invoice Processing Automation', success_rate: 98.6, runs: 432 },
    { name: 'Employee Onboarding Flow', success_rate: 97.1, runs: 278 },
    { name: 'Contract Analysis Workflow', success_rate: 94.3, runs: 193 },
  ],
  review_queue: [
    { id: 'demo-review-1', title: 'Employee onboarding approval', agent: 'HR Agent', priority: 'High', updated_at: new Date(Date.now() - 15 * 60000).toISOString() },
    { id: 'demo-review-2', title: 'Contract exception review', agent: 'Legal Agent', priority: 'Medium', updated_at: new Date(Date.now() - 32 * 60000).toISOString() },
  ],
}

function toChartData(rows = []) {
  return {
    labels: rows.map(row => new Date(`${row.date}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })),
    success: rows.map(row => Number(row.succeeded || 0)),
    failed: rows.map(row => Number(row.failed || 0)),
    review: rows.map(row => Number(row.needs_review || 0)),
  }
}

function relativeTime(value) {
  if (!value) return 'Time unavailable'
  const timestamp = new Date(value).getTime()
  if (!Number.isFinite(timestamp)) return 'Time unavailable'
  const minutes = Math.max(0, Math.floor((Date.now() - timestamp) / 60000))
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

function activityPresentation(state) {
  if (state === 'Succeeded') return { icon: CircleCheck, tone: 'green', detail: 'Executed successfully' }
  if (state === 'Failed') return { icon: CircleAlert, tone: 'red', detail: 'Execution failed' }
  if (state === 'Needs review') return { icon: Clock3, tone: 'orange', detail: 'Waiting for human review' }
  return { icon: Activity, tone: 'blue', detail: state || 'Execution status unavailable' }
}

export function OverviewView({ agents, onToggleAgent, onNavigate, onCreateAgent }) {
  const { isAuthenticated, token, initializing } = useAuth()
  const [overview, setOverview] = useState(null)
  const [loading, setLoading] = useState(Boolean(token))
  const [error, setError] = useState('')
  const [chartRange, setChartRange] = useState('7d')
  const [chartData, setChartData] = useState(null)
  const [chartLoading, setChartLoading] = useState(false)
  const [chartError, setChartError] = useState('')
  const [showAgentList, setShowAgentList] = useState(false)

  useEffect(() => {
    if (initializing) return
    if (!isAuthenticated || !token) {
      setOverview(null)
      setLoading(false)
      setError('')
      return
    }

    let active = true
    setOverview(null)
    setLoading(true)
    setError('')
    overviewApi.get(token)
      .then(data => {
        if (!active) return
        if (!data?.agents || !data?.workflows || !data?.tasks || !data?.executions || !Array.isArray(data.activity)) {
          throw new Error('agent-api returned an invalid overview response.')
        }
        setOverview(data)
      })
      .catch(err => {
        if (active) setError(err.message || 'Could not load workspace overview.')
      })
      .finally(() => { if (active) setLoading(false) })

    return () => { active = false }
  }, [initializing, isAuthenticated, token])

  useEffect(() => {
    if (!isAuthenticated || !token || chartRange === '7d') {
      setChartData(null)
      setChartError('')
      setChartLoading(false)
      return
    }

    let active = true
    setChartData(null)
    setChartError('')
    setChartLoading(true)
    analyticsApi.report(chartRange, token)
      .then(report => {
        if (!active) return
        if (!Array.isArray(report?.trend)) throw new Error('agent-api returned an invalid execution trend.')
        setChartData(toChartData(report.trend))
      })
      .catch(err => {
        if (active) setChartError(err.message || 'Could not load the execution trend.')
      })
      .finally(() => { if (active) setChartLoading(false) })

    return () => { active = false }
  }, [chartRange, isAuthenticated, token])

  const data = overview || (!isAuthenticated && !initializing ? DEMO_OVERVIEW : null)
  const overviewLoading = initializing || loading || (isAuthenticated && !overview && !error)
  const activeCount = data?.agents.active || 0
  const totalAgents = data?.agents.total || 0
  const pausedCount = Math.max(0, totalAgents - activeCount)
  const activePercent = totalAgents ? Math.round((activeCount / totalAgents) * 100) : 0
  const kpis = data ? [
    { label: 'Active AI Agents', icon: Bot, tone: 'purple', value: activeCount, sub: `of ${totalAgents} total agents` },
    { label: 'Total Executions', icon: Activity, tone: 'blue', value: data.executions.total_runs, sub: 'All recorded runs' },
    { label: 'Active Workflows', icon: Workflow, tone: 'green', value: data.workflows.active, sub: `of ${data.workflows.total} total workflows` },
    { label: 'Open Tasks', icon: ListTodo, tone: 'orange', value: data.tasks.open, sub: `${data.tasks.completed} completed` },
    { label: 'Success Rate', icon: CircleCheck, tone: 'cyan', value: data.executions.success_rate, suffix: '%', decimals: 1, sub: `${data.executions.succeeded} successful runs` },
  ] : []
  const sevenDayChart = data ? toChartData(data.activity) : null
  const chartForRange = chartRange === '7d'
    ? (isAuthenticated ? sevenDayChart : null)
    : (isAuthenticated ? chartData : null)

  return (
    <>
      {error && <NoticeBanner tone="error" message={error} />}
      {overviewLoading && <section className="wf-panel db-panel-pad"><p>Loading workspace overview from agent-api...</p></section>}
      {!overviewLoading && !error && !data && isAuthenticated && (
        <section className="wf-panel db-panel-pad"><p>Overview data is not available.</p></section>
      )}

      {data && (
        <>
          <section className="db-kpi-grid" aria-label="Workspace metrics">
            {kpis.map((kpi, idx) => {
              const Icon = kpi.icon
              return (
                <motion.article
                  key={kpi.label}
                  className="db-kpi-card"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: idx * 0.05 }}
                >
                  <div className="db-kpi-top">
                    <span>{kpi.label}</span>
                    <span className={`db-kpi-icon tone-${kpi.tone}`}><Icon size={16} /></span>
                  </div>
                  <div className="db-kpi-value">
                    <AnimatedCounter value={Number(kpi.value) || 0} suffix={kpi.suffix || ''} decimals={kpi.decimals || 0} />
                  </div>
                  <div className="db-kpi-delta">{kpi.sub}</div>
                </motion.article>
              )
            })}
          </section>

          <div className="db-overview-top">
            <section className="wf-panel db-panel-pad">
              <div className="wf-panel-head">
                <div>
                  <h2>Execution Activity</h2>
                  <div className="chart-legend-row">
                    <span><i style={{ background: '#635BFF' }} />Successful</span>
                    <span><i style={{ background: '#DC2626' }} />Failed</span>
                    <span><i style={{ background: '#F59E0B' }} />Human Review</span>
                  </div>
                </div>
                <select
                  className="wf-select"
                  style={{ width: 'auto', minHeight: 34, padding: '4px 10px', fontSize: 12.5 }}
                  aria-label="Chart time period"
                  value={chartRange}
                  onChange={event => setChartRange(event.target.value)}
                >
                  <option value="7d">Last 7 Days</option>
                  <option value="30d">Last 30 Days</option>
                  <option value="90d">Last 90 Days</option>
                </select>
              </div>
              {chartLoading
                ? <p>Loading execution trend...</p>
                : chartError
                  ? <NoticeBanner tone="error" message={chartError} />
                  : chartForRange
                    ? <ExecutionChart range={chartRange === '7d' ? 'Last 7 Days' : chartRange === '30d' ? 'Last 30 Days' : 'Last 90 Days'} height={240} chartData={chartForRange} />
                    : isAuthenticated
                      ? <p>No execution activity is available for this period.</p>
                      : <ExecutionChart range={chartRange === '7d' ? 'Last 7 Days' : chartRange === '30d' ? 'Last 30 Days' : 'Last 90 Days'} height={240} />}
            </section>

            <section className="wf-panel db-panel-pad">
              <div className="wf-panel-head">
                <div><h2>Recent Activity</h2><p>Latest runs recorded for this workspace</p></div>
                <button type="button" className="btn btn-secondary btn-xs" onClick={() => onNavigate('executions')}>View All</button>
              </div>
              <div className="db-activity-list">
                {(data.recent_executions || []).map(item => {
                  const presentation = activityPresentation(item.state)
                  const Icon = presentation.icon
                  return (
                    <div className="db-activity-row" key={item.run_id || item.id}>
                      <span className={`db-activity-icon tone-${presentation.tone}`}><Icon size={15} /></span>
                      <div className="db-activity-copy">
                        <strong>{item.name}</strong>
                        <small>{presentation.detail}</small>
                      </div>
                      <time>{relativeTime(item.created_at)}</time>
                    </div>
                  )
                })}
                {!(data.recent_executions || []).length && <p>No executions have been recorded yet.</p>}
              </div>
            </section>
          </div>

          <div className="db-overview-bottom">
            <section className="wf-panel db-panel-pad">
              <div className="wf-panel-head">
                <div><h2>Most-Run Workflows</h2><p>Ranked by runs during the last 30 days</p></div>
                <button type="button" className="btn btn-secondary btn-xs" onClick={() => onNavigate('workflows')}>View All</button>
              </div>
              <div className="wf-table-wrap">
                <table className="wf-table" style={{ minWidth: 0 }}>
                  <thead><tr><th>Workflow</th><th>Success</th><th>Runs</th></tr></thead>
                  <tbody>
                    {(data.top_workflows || []).map(item => (
                      <tr key={item.name}>
                        <td><strong style={{ color: 'var(--color-heading)', fontSize: 13 }}>{item.name}</strong></td>
                        <td style={{ fontWeight: 600, color: 'var(--color-success-text)' }}>{Number(item.success_rate || 0).toFixed(1)}%</td>
                        <td style={{ fontVariantNumeric: 'tabular-nums' }}>{Number(item.runs || 0).toLocaleString()}</td>
                      </tr>
                    ))}
                    {!(data.top_workflows || []).length && <tr><td colSpan="3">No workflow runs recorded in the last 30 days.</td></tr>}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="wf-panel db-panel-pad">
              <div className="wf-panel-head">
                <div><h2>Human Review Queue</h2><p>Tasks awaiting review</p></div>
                <button type="button" className="btn btn-secondary btn-xs" onClick={() => onNavigate('tasks')}>View All</button>
              </div>
              <div className="db-review-list">
                {(data.review_queue || []).map(task => (
                  <div className="db-review-row" key={task.id}>
                    <span className="db-review-count tone-orange" aria-label="Awaiting review">R</span>
                    <div>
                      <strong>{task.title}</strong>
                      <small>{task.agent || 'Unassigned'} · {task.priority || 'Normal'} priority · Updated {relativeTime(task.updated_at)}</small>
                    </div>
                  </div>
                ))}
                {!(data.review_queue || []).length && <p>No tasks are awaiting review.</p>}
              </div>
            </section>

            <section className="wf-panel db-panel-pad">
              <div className="wf-panel-head">
                <div><h2>AI Agent Status</h2><p>Current workspace totals</p></div>
                <button type="button" className="btn btn-ghost btn-xs" onClick={() => setShowAgentList(value => !value)}>
                  {showAgentList ? 'Hide list' : 'Quick toggle'} <ArrowRight size={13} />
                </button>
              </div>
              <div className="db-donut-layout">
                <div className="db-donut" style={{ background: `conic-gradient(#16A34A 0 ${activePercent}%, #CBD5E1 ${activePercent}% 100%)` }}>
                  <div className="db-donut-inner"><strong>{totalAgents}</strong><span>Total Agents</span></div>
                </div>
                <div className="db-donut-legend">
                  <span><i style={{ background: '#16A34A' }} />Active<b>{activeCount}</b></span>
                  <span><i style={{ background: '#CBD5E1' }} />Not active<b>{pausedCount}</b></span>
                </div>
              </div>
              {showAgentList ? (
                <div style={{ display: 'grid', gap: 8, marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--color-border-subtle)' }}>
                  {agents.map(agent => (
                    <div key={agent.id || agent.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                      <div>
                        <strong style={{ display: 'block', fontSize: 13, color: 'var(--color-heading)' }}>{agent.name}</strong>
                        <small style={{ fontSize: 11.5, color: 'var(--color-body)' }}>{agent.role}</small>
                      </div>
                      <button type="button" onClick={() => onToggleAgent(agent.name)}><StatusPill status={agent.status} /></button>
                    </div>
                  ))}
                  {!agents.length && <p>No agents are available.</p>}
                  <button type="button" className="btn btn-secondary btn-sm" style={{ marginTop: 4 }} onClick={onCreateAgent}>
                    <Plus size={14} /> Create agent
                  </button>
                </div>
              ) : (
                <button type="button" className="btn btn-secondary btn-sm" style={{ width: '100%' }} onClick={() => onNavigate('agents')}>
                  Open AI Agent Studio <ArrowRight size={14} />
                </button>
              )}
            </section>
          </div>
          {!isAuthenticated && <p className="wf-hint" style={{ marginTop: 18 }}>Demo workspace · Metrics and activity shown are sample data. Sign in to load your organization’s overview from agent-api.</p>}
        </>
      )}
    </>
  )
}
