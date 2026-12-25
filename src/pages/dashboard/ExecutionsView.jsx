import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Activity, ArrowRight, Bot, Check, CircleAlert, CircleCheck,
  Clock3, ScrollText, Search, Workflow, X
} from 'lucide-react'
import { sampleExecutions } from '../../data/platformData'
import { EmptyState, NoticeBanner, StatusPill } from '../../components/ui/Primitives'
import { ExecutionChart } from '../../components/ai/ExecutionChart'

export function ExecutionsView() {
  const [filter, setFilter] = useState('All runs')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)
  const [notice, setNotice] = useState('')
  const filters = ['All runs', 'Succeeded', 'Failed', 'Needs review']

  const visible = sampleExecutions.filter(r =>
    (filter === 'All runs' || r.state === filter) &&
    `${r.name} ${r.kind} ${r.id} ${r.trigger}`.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div className="db-kpi-grid four">
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Runs Today</span><span className="db-kpi-icon tone-blue"><Activity size={16} /></span></div><div className="db-kpi-value">1,284</div><div className="db-kpi-delta"><span className="pos">↑ 12%</span> from yesterday</div></article>
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Success Rate</span><span className="db-kpi-icon tone-green"><CircleCheck size={16} /></span></div><div className="db-kpi-value">96.3%</div><div className="db-kpi-delta"><span className="pos">↑ 2.4%</span> this week</div></article>
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Avg Duration</span><span className="db-kpi-icon tone-orange"><Clock3 size={16} /></span></div><div className="db-kpi-value">4.8s</div><div className="db-kpi-delta"><span className="pos">↓ 0.6s</span> this week</div></article>
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Needs Attention</span><span className="db-kpi-icon tone-red"><CircleAlert size={16} /></span></div><div className="db-kpi-value">3</div><div className="db-kpi-delta"><span className="warn">2 failures</span> · 1 review</div></article>
      </div>

      <section className="wf-panel db-panel-pad">
        <div className="wf-panel-head">
          <div>
            <h2>Run Activity</h2>
            <p>Execution volume and outcomes across the last 7 days</p>
          </div>
          <StatusPill status="sample" label="Sample monitoring data" />
        </div>
        <div className="chart-legend-row" style={{ marginBottom: 8 }}>
          <span><i style={{ background: '#635BFF' }} />Succeeded</span>
          <span><i style={{ background: '#DC2626' }} />Failed</span>
          <span><i style={{ background: '#F59E0B' }} />Needs Review</span>
        </div>
        <ExecutionChart range="Last 7 Days" height={220} />
      </section>

      <NoticeBanner tone="info" message={notice} onDismiss={() => setNotice('')} />

      <section className="wf-panel" style={{ overflow: 'hidden' }}>
        <div className="wf-panel-head" style={{ padding: '18px 20px', marginBottom: 0, borderBottom: '1px solid var(--color-border-subtle)' }}>
          <div><h3>Recent Executions</h3><p>Click any row to inspect the full run trace.</p></div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setNotice('Export is ready to connect to your execution log service.')}><ScrollText size={14} /> Export Logs</button>
        </div>

        <div style={{ padding: '14px 20px', display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          <label className="wf-search" style={{ flex: '1 1 220px', maxWidth: 300 }}><Search size={14} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search runs, agents, or IDs..." /></label>
          <div className="wf-filter-pills">
            {filters.map(item => (
              <button key={item} type="button" className={filter === item ? 'selected' : ''} onClick={() => setFilter(item)}>
                {item}{item === 'Failed' ? ' (2)' : item === 'Needs review' ? ' (1)' : ''}
              </button>
            ))}
          </div>
        </div>

        <div className="wf-table-wrap">
          <table className="wf-table">
            <thead><tr><th>Run</th><th>Status</th><th>Started</th><th>Duration</th><th>Tokens</th><th /></tr></thead>
            <tbody>
              {visible.map(run => (
                <tr key={run.id} className={selected?.id === run.id ? 'selected-row' : ''} style={{ cursor: 'pointer' }} onClick={() => setSelected(run)}>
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
                  <td><button type="button" className="icon-btn sm" aria-label={`View ${run.name}`} onClick={e => { e.stopPropagation(); setSelected(run) }}><ArrowRight size={14} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
          {visible.length === 0 && <EmptyState icon={Search} title="No runs match" description="Adjust your search term or status filter." />}
        </div>

        <div style={{ padding: '12px 20px', borderTop: '1px solid var(--color-border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12.5, color: 'var(--color-body)', flexWrap: 'wrap', gap: 10 }}>
          <span>Showing {visible.length} of 1,284 runs · Sample data</span>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <button type="button" className="btn btn-secondary btn-xs" disabled>Previous</button>
            <span className="chip">1</span>
            <button type="button" className="btn btn-secondary btn-xs" onClick={() => setNotice('More execution history will appear when live monitoring is connected.')}>Next</button>
          </div>
        </div>
      </section>

      <AnimatePresence>
        {selected && (
          <motion.div className="wf-drawer-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelected(null)}>
            <motion.aside className="wf-drawer" initial={{ x: 420 }} animate={{ x: 0 }} exit={{ x: 420 }} transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }} onClick={e => e.stopPropagation()}>
              <div style={{ padding: 22, borderBottom: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <StatusPill status={selected.state} />
                  <button type="button" className="icon-btn sm" onClick={() => setSelected(null)} aria-label="Close"><X size={16} /></button>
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
                  {[['Started', selected.started], ['Duration', selected.duration], ['Trigger', selected.trigger], ['Source', selected.actor], ['Tokens', selected.tokens]].map(([k, v]) => (
                    <div key={k}><dt style={{ fontSize: 11, color: 'var(--color-muted)', textTransform: 'uppercase' }}>{k}</dt><dd style={{ margin: '2px 0 0', fontSize: 13, fontWeight: 600, color: 'var(--color-heading)' }}>{v}</dd></div>
                  ))}
                </dl>
                <div>
                  <h3 style={{ fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-muted)', marginBottom: 10 }}>Execution Trace</h3>
                  <div style={{ display: 'grid', gap: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><span className="db-kpi-icon tone-green" style={{ width: 24, height: 24 }}><Check size={12} /></span><div style={{ flex: 1 }}><strong style={{ display: 'block', fontSize: 13 }}>Request received</strong><small style={{ fontSize: 12 }}>{selected.trigger}</small></div><code style={{ fontSize: 11.5 }}>0.1s</code></div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><span className={`db-kpi-icon tone-${selected.state === 'Failed' ? 'red' : selected.state === 'Needs review' ? 'orange' : 'green'}`} style={{ width: 24, height: 24 }}><Check size={12} /></span><div style={{ flex: 1 }}><strong style={{ display: 'block', fontSize: 13 }}>Agent / workflow step</strong><small style={{ fontSize: 12 }}>{selected.state === 'Failed' ? 'Stopped with an error' : selected.state === 'Needs review' ? 'Awaiting human review' : 'Completed cleanly'}</small></div><code style={{ fontSize: 11.5 }}>{selected.duration}</code></div>
                  </div>
                </div>
                {selected.state === 'Failed' && (
                  <button type="button" className="btn btn-primary" onClick={() => setNotice(`Retry is not connected yet for ${selected.id}.`)}><Activity size={15} /> Retry Run</button>
                )}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="wf-proto-note"><CircleAlert size={15} /><span><strong>Monitoring data is illustrative.</strong> Connect an execution event store to stream live traces and retries.</span></div>
    </div>
  )
}
