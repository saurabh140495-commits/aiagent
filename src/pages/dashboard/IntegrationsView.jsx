import React, { useState } from 'react'
import { ArrowRight, Check, CircleAlert, Database, Plug, Search, ShieldCheck, Workflow } from 'lucide-react'
import { integrationCatalog } from '../../data/platformData'
import { EmptyState, NoticeBanner, StatusPill } from '../../components/ui/Primitives'

export function IntegrationsView() {
  const [connected, setConnected] = useState(() => {
    try { return JSON.parse(window.localStorage.getItem('workforce-ai-integrations') || '[]') }
    catch { return [] }
  })
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All apps')
  const [showConnected, setShowConnected] = useState(false)
  const [message, setMessage] = useState('')

  const categories = ['All apps', 'Knowledge', 'Communication', 'CRM', 'Productivity', 'Support']
  const visible = integrationCatalog.filter(app =>
    (category === 'All apps' || app.category === category) &&
    (!showConnected || connected.includes(app.name)) &&
    `${app.name} ${app.category} ${app.description}`.toLowerCase().includes(query.toLowerCase())
  )

  const toggleConnection = name => {
    const next = connected.includes(name) ? connected.filter(i => i !== name) : [...connected, name]
    setConnected(next)
    window.localStorage.setItem('workforce-ai-integrations', JSON.stringify(next))
    setMessage(`${name} ${next.includes(name) ? 'added to' : 'removed from'} your demo connections.`)
  }

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <section className="db-dark-banner">
        <div>
          <span className="eyebrow dark"><Plug size={13} /> Connect Your Workspace</span>
          <h2>Bring your tools into the flow</h2>
          <p>Connect the apps your team already uses so agents can retrieve context, sync CRM records, and trigger real business actions.</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 18, flexWrap: 'wrap' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#CBD5E1' }}><ShieldCheck size={15} color="#34D399" /> Granular permission controls</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {['G', '✣', 'N', 'H'].map(m => (
            <span key={m} style={{ width: 46, height: 46, borderRadius: 14, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.16)', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 18 }}>{m}</span>
          ))}
        </div>
      </section>

      <NoticeBanner tone="info" message={message} onDismiss={() => setMessage('')} />

      <div className="db-kpi-grid three">
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Connected Apps</span><span className="db-kpi-icon tone-purple"><Plug size={16} /></span></div><div className="db-kpi-value">{connected.length}</div><div className="db-kpi-delta">Saved in workspace</div></article>
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Knowledge Sources</span><span className="db-kpi-icon tone-blue"><Database size={16} /></span></div><div className="db-kpi-value">{connected.filter(n => integrationCatalog.find(a => a.name === n)?.category === 'Knowledge').length}</div><div className="db-kpi-delta">Connected for RAG</div></article>
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Workflow Actions</span><span className="db-kpi-icon tone-green"><Workflow size={16} /></span></div><div className="db-kpi-value" style={{ fontSize: 22 }}>Ready</div><div className="db-kpi-delta">Configure inside builder</div></article>
      </div>

      <div className="db-toolbar">
        <label className="wf-search" style={{ minWidth: 220, flex: '0 1 300px' }}><Search size={15} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search integrations..." /></label>
        <div className="db-toolbar-group">
          <div className="wf-filter-pills">
            {categories.map(c => <button key={c} type="button" className={category === c ? 'selected' : ''} onClick={() => setCategory(c)}>{c}</button>)}
          </div>
          <button type="button" className={`btn btn-sm ${showConnected ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setShowConnected(v => !v)}>
            <Check size={14} /> Connected ({connected.length})
          </button>
        </div>
      </div>

      <div className="int-grid">
        {visible.map(app => {
          const isConnected = connected.includes(app.name)
          return (
            <article className="int-card" key={app.name}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                <span className={`int-mark ${app.tone}`}>{app.mark}</span>
                {app.popular && <span className="chip" style={{ background: 'var(--color-primary-soft)', color: 'var(--color-primary)', fontWeight: 700, fontSize: 10.5 }}>POPULAR</span>}
              </div>
              <h3 style={{ fontSize: 16, marginBottom: 3 }}>{app.name}</h3>
              <span style={{ fontSize: 12, color: 'var(--color-muted)', marginBottom: 10 }}>{app.category}</span>
              <p style={{ fontSize: 13, lineHeight: 1.55, flex: 1, marginBottom: 18 }}>{app.description}</p>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 14, borderTop: '1px solid var(--color-border-subtle)' }}>
                <StatusPill status={isConnected ? 'connected' : 'available'} label={isConnected ? 'Connected' : 'Available'} />
                <button type="button" className={`btn btn-xs ${isConnected ? 'btn-secondary' : 'btn-primary'}`} onClick={() => toggleConnection(app.name)}>
                  {isConnected ? 'Disconnect' : <>Connect <ArrowRight size={12} /></>}
                </button>
              </div>
            </article>
          )
        })}
      </div>

      {visible.length === 0 && <div className="wf-panel"><EmptyState icon={Plug} title="No matching integrations" description="Try another search or category filter." /></div>}

      <div className="wf-proto-note"><CircleAlert size={15} /><span><strong>Demo connection controls.</strong> Connection states are saved locally in this browser. Live OAuth and sync require backend credentials.</span></div>
    </div>
  )
}
