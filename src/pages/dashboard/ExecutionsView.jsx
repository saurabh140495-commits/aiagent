import React, { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Activity, ArrowRight, Bot, Check, CircleAlert, CircleCheck,
  Clock3, RefreshCw, Search, Workflow, X
} from 'lucide-react'
import { sampleExecutions } from '../../data/platformData'
import { useAuth } from '../../context/AuthContext'
import { executionsApi } from '../../lib/api'
import { EmptyState, NoticeBanner, StatusPill } from '../../components/ui/Primitives'
import { ExecutionChart } from '../../components/ai/ExecutionChart'

const PAGE_SIZE = 50

function mapExecution(run) {
  return {
    id: run.run_id,
    name: run.name,
    kind: run.kind,
    state: run.state,
    started: run.created_at ? new Date(run.created_at).toLocaleString() : 'Unknown',
    duration: `${(Number(run.duration_ms || 0) / 1000).toFixed(2)}s`,
    tokens: Number(run.tokens || 0).toLocaleString(),
    trigger: run.trigger || 'Unknown',
    detail: run.error || run.output_text || run.input_text || 'No execution details recorded.',
    input: run.input_text || '',
    output: run.output_text || '',
    error: run.error || '',
    actor: run.actor || 'Workspace',
    model: run.model || 'Not recorded',
    trace: Array.isArray(run.trace) ? run.trace : [],
  }
}

export function ExecutionsView() {
  const { isAuthenticated, token, initializing } = useAuth()
  const [filter, setFilter] = useState('All runs')
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [offset, setOffset] = useState(0)
  const [selected, setSelected] = useState(null)
  const [notice, setNotice] = useState('')
  const [noticeTone, setNoticeTone] = useState('info')
  const [liveRows, setLiveRows] = useState([])
  const [summary, setSummary] = useState(null)
  const [daily, setDaily] = useState(null)
  const [totalFiltered, setTotalFiltered] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(() => Boolean(token && initializing))
  const [refreshVersion, setRefreshVersion] = useState(0)
  const [detailLoading, setDetailLoading] = useState(false)
  const detailRequest = useRef(0)
  const filters = ['All runs', 'Succeeded', 'Failed', 'Needs review']
  const isDemo = !token && !initializing

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query.trim()), 250)
    return () => window.clearTimeout(timer)
  }, [query])

  useEffect(() => {
    if (initializing) return
    if (!isAuthenticated || !token) {
      setLiveRows([])
      setSummary(null)
      setDaily(null)
      setTotalFiltered(sampleExecutions.length)
      setHasMore(false)
      setLoading(false)
      return
    }
    let active = true
    setLoading(true)
    setNotice('')
    executionsApi.list({ state: filter, search: debouncedQuery, limit: PAGE_SIZE, offset }, token)
      .then(data => {
        if (!active) return
        if (!Array.isArray(data?.items) || !data?.summary || !Array.isArray(data?.daily)) {
          throw new Error('agent-api returned an invalid executions response.')
        }
        setSummary(data.summary)
        setDaily(data.daily)
        setLiveRows(data.items.map(mapExecution))
        setTotalFiltered(Number(data.total_filtered) || 0)
        setHasMore(Boolean(data.has_more))
        setNoticeTone('success')
      })
      .catch(err => {
        if (active) {
          setNoticeTone('error')
          setNotice(err.message || 'Could not load executions from agent-api.')
        }
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [initializing, isAuthenticated, token, filter, debouncedQuery, offset, refreshVersion])

  useEffect(() => {
    if (!isAuthenticated || initializing) return
    const timer = window.setInterval(() => setRefreshVersion(version => version + 1), 30000)
    return () => window.clearInterval(timer)
  }, [isAuthenticated, initializing])

  const sourceRows = isDemo ? sampleExecutions : liveRows
  const visible = isDemo
    ? sourceRows.filter(r =>
      (filter === 'All runs' || r.state === filter) &&
      `${r.name} ${r.kind} ${r.id} ${r.trigger}`.toLowerCase().includes(query.toLowerCase())
    )
    : sourceRows
  const displaySummary = isDemo ? {
    total: sampleExecutions.length,
    succeeded: sampleExecutions.filter(run => run.state === 'Succeeded').length,
    failed: sampleExecutions.filter(run => run.state === 'Failed').length,
    needs_review: sampleExecutions.filter(run => run.state === 'Needs review').length,
    success_rate: Math.round(sampleExecutions.filter(run => run.state === 'Succeeded').length / sampleExecutions.length * 1000) / 10,
    avg_duration_ms: Math.round(sampleExecutions.reduce((sum, run) => sum + Number.parseFloat(run.duration) * 1000, 0) / sampleExecutions.length),
    total_tokens: sampleExecutions.reduce((sum, run) => sum + (Number.parseInt(run.tokens.replace(/,/g, ''), 10) || 0), 0),
  } : summary
  const chartData = daily && {
    labels: daily.map(day => new Date(`${day.date}T00:00:00Z`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' })),
    success: daily.map(day => day.succeeded),
    failed: daily.map(day => day.failed),
    review: daily.map(day => day.needs_review),
  }

  const inspectRun = async run => {
    const requestId = ++detailRequest.current
    setSelected(run)
    if (!isAuthenticated || !token) return
    setDetailLoading(true)
    try {
      const details = await executionsApi.get(run.id, token)
      if (detailRequest.current === requestId) setSelected(mapExecution(details))
    } catch (err) {
      if (detailRequest.current === requestId) {
        setNoticeTone('error')
        setNotice(err.message || 'Could not load execution details.')
      }
    } finally {
      if (detailRequest.current === requestId) setDetailLoading(false)
    }
  }

  const closeDetails = () => {
    detailRequest.current += 1
    setSelected(null)
    setDetailLoading(false)
  }

  const changeFilter = value => {
    setFilter(value)
    setOffset(0)
  }

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div className="db-kpi-grid four">
        <article className="db-kpi-card"><div className="db-kpi-top"><span>{isDemo ? 'Sample Runs' : 'Recorded Runs'}</span><span className="db-kpi-icon tone-blue"><Activity size={16} /></span></div><div className="db-kpi-value">{displaySummary?.total ?? (loading ? '…' : '—')}</div><div className="db-kpi-delta">{isDemo ? 'Illustrative data' : summary ? 'All recorded executions' : loading ? 'Loading from agent-api' : 'Execution summary unavailable'}</div></article>
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Success Rate</span><span className="db-kpi-icon tone-green"><CircleCheck size={16} /></span></div><div className="db-kpi-value">{displaySummary ? `${displaySummary.success_rate}%` : loading ? '…' : '—'}</div><div className="db-kpi-delta"><span className="pos">{displaySummary ? `${displaySummary.succeeded} succeeded` : ''}</span> {displaySummary ? 'recorded' : isDemo ? 'Sample rate' : 'No API summary'}</div></article>
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Avg Duration</span><span className="db-kpi-icon tone-orange"><Clock3 size={16} /></span></div><div className="db-kpi-value">{displaySummary ? `${(displaySummary.avg_duration_ms / 1000).toFixed(2)}s` : loading ? '…' : '—'}</div><div className="db-kpi-delta">{displaySummary ? `${displaySummary.total_tokens.toLocaleString()} tokens used` : isDemo ? 'Sample usage' : 'No API summary'}</div></article>
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Needs Attention</span><span className="db-kpi-icon tone-red"><CircleAlert size={16} /></span></div><div className="db-kpi-value">{displaySummary ? displaySummary.failed + displaySummary.needs_review : loading ? '…' : '—'}</div><div className="db-kpi-delta"><span className="warn">{displaySummary ? `${displaySummary.failed} failures` : ''}</span>{displaySummary ? ` · ${displaySummary.needs_review} review` : isDemo ? 'Sample data' : 'No API summary'}</div></article>
      </div>

      <section className="wf-panel db-panel-pad">
        <div className="wf-panel-head">
          <div>
            <h2>Run Activity</h2>
            <p>Daily execution outcomes for the last 7 days</p>
          </div>
          <StatusPill status={isDemo ? 'sample' : loading ? 'pending' : noticeTone === 'error' ? 'error' : 'active'} label={isDemo ? 'Sample monitoring data' : loading ? 'Refreshing' : noticeTone === 'error' ? 'API error' : 'Live API data'} />
        </div>
        <div className="chart-legend-row" style={{ marginBottom: 8 }}>
          <span><i style={{ background: '#635BFF' }} />Succeeded</span>
          <span><i style={{ background: '#DC2626' }} />Failed</span>
          <span><i style={{ background: '#F59E0B' }} />Needs Review</span>
        </div>
        {isDemo
          ? <ExecutionChart range="Last 7 Days" height={220} />
          : chartData
            ? <ExecutionChart range="Last 7 Days" height={220} chartData={chartData} />
            : <div style={{ minHeight: 220, display: 'grid', placeItems: 'center', color: 'var(--color-muted)', fontSize: 13 }}>{loading ? 'Loading monitoring data...' : 'Daily monitoring data is unavailable.'}</div>}
      </section>

      <NoticeBanner tone={noticeTone} message={notice} onDismiss={() => setNotice('')} />

      <section className="wf-panel" style={{ overflow: 'hidden' }}>
        <div className="wf-panel-head" style={{ padding: '18px 20px', marginBottom: 0, borderBottom: '1px solid var(--color-border-subtle)' }}>
          <div><h3>Recent Executions</h3><p>Click any row to load its complete execution details.</p></div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setRefreshVersion(version => version + 1)} disabled={!isAuthenticated || loading}><RefreshCw size={14} /> {loading ? 'Refreshing...' : 'Refresh'}</button>
        </div>

        <div style={{ padding: '14px 20px', display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          <label className="wf-search" style={{ flex: '1 1 220px', maxWidth: 300 }}><Search size={14} /><input value={query} onChange={e => { setQuery(e.target.value); setOffset(0) }} placeholder="Search runs, agents, or IDs..." /></label>
          <div className="wf-filter-pills">
            {filters.map(item => (
              <button key={item} type="button" className={filter === item ? 'selected' : ''} onClick={() => changeFilter(item)}>
                {item}{item === 'Succeeded' ? ` (${displaySummary?.succeeded ?? '—'})` : item === 'Failed' ? ` (${displaySummary?.failed ?? '—'})` : item === 'Needs review' ? ` (${displaySummary?.needs_review ?? '—'})` : ''}
              </button>
            ))}
          </div>
        </div>

        <div className="wf-table-wrap">
          <table className="wf-table">
            <thead><tr><th>Run</th><th>Status</th><th>Started</th><th>Duration</th><th>Tokens</th><th /></tr></thead>
            <tbody>
              {loading && visible.length === 0 ? (
                <tr><td colSpan="6">Loading executions...</td></tr>
              ) : visible.map(run => (
                <tr key={run.id} className={selected?.id === run.id ? 'selected-row' : ''} style={{ cursor: 'pointer' }} onClick={() => inspectRun(run)}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span className={`db-kpi-icon tone-${run.kind === 'AI Agent' ? 'purple' : 'blue'}`} style={{ width: 32, height: 32 }}>
                        {run.kind === 'AI Agent' ? <Bot size={15} /> : <Workflow size={15} />}
                      </span>
                      <div>
                        <strong style={{ display: 'block', color: 'var(--color-heading)', fontSize: 13.5 }}>{run.name}</strong>
                        <small style={{ color: 'var(--color-muted)', fontSize: 12 }}>{run.id} · {run.kind}</small>
                      </div>
                    </div>
                  </td>
                  <td><StatusPill status={run.state} /></td>
                  <td>{run.started}</td>
                  <td><code>{run.duration}</code></td>
                  <td>{run.tokens}</td>
                  <td><button type="button" className="icon-btn sm" aria-label={`View ${run.name}`} onClick={e => { e.stopPropagation(); inspectRun(run) }}><ArrowRight size={14} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && visible.length === 0 && <EmptyState icon={Search} title={isDemo ? 'No sample runs match' : 'No executions found'} description={isDemo ? 'Sign in to load executions from agent-api.' : 'Adjust your search term or status filter.'} />}
        </div>

        <div style={{ padding: '12px 20px', borderTop: '1px solid var(--color-border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12.5, color: 'var(--color-body)', flexWrap: 'wrap', gap: 10 }}>
          <span>{isDemo
            ? `Showing ${visible.length} sample run(s)`
            : `Showing ${visible.length ? offset + 1 : 0}–${offset + visible.length} of ${totalFiltered} execution(s)`}</span>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <button type="button" className="btn btn-secondary btn-xs" disabled={isDemo || offset === 0 || loading} onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}>Previous</button>
            <span className="chip">{isDemo ? 'Demo' : Math.floor(offset / PAGE_SIZE) + 1}</span>
            <button type="button" className="btn btn-secondary btn-xs" disabled={isDemo || !hasMore || loading} onClick={() => setOffset(offset + PAGE_SIZE)}>Next</button>
          </div>
        </div>
      </section>

      <AnimatePresence>
        {selected && (
          <motion.div className="wf-drawer-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeDetails}>
            <motion.aside className="wf-drawer" initial={{ x: 420 }} animate={{ x: 0 }} exit={{ x: 420 }} transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }} onClick={e => e.stopPropagation()}>
              <div style={{ padding: 22, borderBottom: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <StatusPill status={selected.state} />
                  <button type="button" className="icon-btn sm" onClick={closeDetails} aria-label="Close"><X size={16} /></button>
                </div>
                <h2 style={{ fontSize: 20 }}>{selected.name}</h2>
                <small style={{ color: 'var(--color-muted)' }}>{selected.id} · {selected.kind}</small>
              </div>
              <div style={{ padding: 22, display: 'grid', gap: 20 }}>
                <div>
                  <h3 style={{ fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-muted)', marginBottom: 8 }}>Summary</h3>
                  <p style={{ fontSize: 14, lineHeight: 1.6 }}>{selected.detail}</p>
                </div>
                <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, padding: 14, borderRadius: 12, background: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
                  {[['Started', selected.started], ['Duration', selected.duration], ['Trigger', selected.trigger], ['Source', selected.actor], ['Model', selected.model], ['Tokens', selected.tokens]].map(([k, v]) => (
                    <div key={k}><dt style={{ fontSize: 11, color: 'var(--color-muted)', textTransform: 'uppercase' }}>{k}</dt><dd style={{ margin: '2px 0 0', fontSize: 13, fontWeight: 600, color: 'var(--color-heading)' }}>{v}</dd></div>
                  ))}
                </dl>
                {detailLoading && <p style={{ fontSize: 12.5, color: 'var(--color-muted)' }}>Loading full execution details...</p>}
                {selected.input && (
                  <div>
                    <h3 style={{ fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-muted)', marginBottom: 8 }}>Input</h3>
                    <p style={{ fontSize: 13, lineHeight: 1.55, whiteSpace: 'pre-wrap' }}>{selected.input}</p>
                  </div>
                )}
                {selected.output && (
                  <div>
                    <h3 style={{ fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-muted)', marginBottom: 8 }}>Output</h3>
                    <p style={{ fontSize: 13, lineHeight: 1.55, whiteSpace: 'pre-wrap' }}>{selected.output}</p>
                  </div>
                )}
                {selected.error && (
                  <div style={{ padding: 12, borderRadius: 10, background: 'var(--color-danger-soft, #FEF2F2)', color: 'var(--color-danger-text, #991B1B)' }}>
                    <strong style={{ display: 'block', fontSize: 12, marginBottom: 4 }}>Execution error</strong>
                    <p style={{ fontSize: 13, lineHeight: 1.5 }}>{selected.error}</p>
                  </div>
                )}
                <div>
                  <h3 style={{ fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-muted)', marginBottom: 10 }}>Execution Trace</h3>
                  <div style={{ display: 'grid', gap: 10 }}>
                    {selected.trace.length
                      ? selected.trace.map((step, index) => {
                        const failedStep = selected.state === 'Failed' && index === selected.trace.length - 1
                        const tone = failedStep ? 'red' : selected.state === 'Needs review' ? 'orange' : 'green'
                        const elapsed = Number.isFinite(Number(step.ms)) ? `${(Number(step.ms) / 1000).toFixed(2)}s` : ''
                        return (
                          <div key={`${step.step || 'step'}-${index}`} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <span className={`db-kpi-icon tone-${tone}`} style={{ width: 24, height: 24 }}>{failedStep ? <CircleAlert size={12} /> : <Check size={12} />}</span>
                            <div style={{ flex: 1 }}><strong style={{ display: 'block', fontSize: 13 }}>{step.step || `Step ${index + 1}`}</strong><small style={{ fontSize: 12 }}>{step.detail || 'No step details recorded.'}</small></div>
                            {elapsed && <code style={{ fontSize: 11.5 }}>{elapsed}</code>}
                          </div>
                        )
                      })
                      : <p style={{ fontSize: 12.5, color: 'var(--color-muted)' }}>No trace steps were recorded for this run.</p>}
                  </div>
                </div>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="wf-proto-note"><CircleAlert size={15} /><span>{isDemo ? <><strong>Demo monitoring view.</strong> The displayed sample runs are illustrative. Sign in to view organization executions from agent-api.</> : <><strong>Live execution monitoring.</strong> The dashboard reads organization-scoped agent and workflow run logs from agent-api and refreshes automatically every 30 seconds.</>}</span></div>
    </div>
  )
}
