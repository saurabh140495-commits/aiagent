import React, { useEffect, useState } from 'react'
import { ArrowRight, Check, CircleAlert, Database, KeyRound, Plug, Search, ShieldCheck, Workflow } from 'lucide-react'
import { integrationCatalog } from '../../data/platformData'
import { useAuth } from '../../context/AuthContext'
import { integrationsApi } from '../../lib/api'
import { EmptyState, Modal, NoticeBanner, StatusPill } from '../../components/ui/Primitives'

export function IntegrationsView() {
  const { isAuthenticated, token, initializing } = useAuth()
  const [connected, setConnected] = useState(() => {
    if (token) return []
    try { return JSON.parse(window.localStorage.getItem('workforce-ai-integrations') || '[]') }
    catch { return [] }
  })
  const [secretStatus, setSecretStatus] = useState({})
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All apps')
  const [showConnected, setShowConnected] = useState(false)
  const [message, setMessage] = useState('')
  const [tone, setTone] = useState('info')
  const [configApp, setConfigApp] = useState(null)
  const [secretDraft, setSecretDraft] = useState('')
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(() => Boolean(token && initializing))
  const [disconnecting, setDisconnecting] = useState('')

  useEffect(() => {
    if (initializing) return
    if (!isAuthenticated || !token) {
      try { setConnected(JSON.parse(window.localStorage.getItem('workforce-ai-integrations') || '[]')) }
      catch { setConnected([]) }
      setSecretStatus({})
      return
    }
    let active = true
    setConnected([])
    setSecretStatus({})
    setLoading(true)
    integrationsApi.list(token)
      .then(rows => {
        if (!active) return
        if (!Array.isArray(rows)) throw new Error('agent-api returned an invalid integrations response.')
        setConnected(rows.filter(r => r.is_connected).map(r => r.provider))
        const map = {}
        rows.forEach(r => { map[r.provider] = r.has_secret })
        setSecretStatus(map)
      })
      .catch(err => {
        if (active) {
          setTone('error')
          setMessage(err.message || 'Could not load integrations from agent-api.')
        }
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [initializing, isAuthenticated, token])

  const categories = ['All apps', 'AI Models', 'AI Video', 'Knowledge', 'Communication', 'CRM', 'Productivity', 'Support']
  const visible = integrationCatalog.filter(app =>
    (category === 'All apps' || app.category === category) &&
    (!showConnected || connected.includes(app.name)) &&
    `${app.name} ${app.category} ${app.description}`.toLowerCase().includes(query.toLowerCase())
  )

  const handleConnectClick = async app => {
    const isConnected = connected.includes(app.name)
    if (isConnected) {
      if (isAuthenticated && token) {
        setDisconnecting(app.name)
        try {
          await integrationsApi.disconnect(app.name, token)
          setConnected(curr => curr.filter(n => n !== app.name))
          setSecretStatus(curr => ({ ...curr, [app.name]: false }))
          setTone('info')
          setMessage(`${app.name} disconnected from agent-api.`)
        } catch (err) {
          setTone('error')
          setMessage(err.message || 'Could not disconnect integration.')
        } finally {
          setDisconnecting('')
        }
        return
      }
      const next = connected.filter(i => i !== app.name)
      setConnected(next)
      window.localStorage.setItem('workforce-ai-integrations', JSON.stringify(next))
      setTone('info')
      setMessage(`${app.name} disconnected.`)
      return
    }

    if (isAuthenticated && token) {
      setSecretDraft('')
      setConfigApp(app)
      return
    }

    const next = [...connected, app.name]
    setConnected(next)
    window.localStorage.setItem('workforce-ai-integrations', JSON.stringify(next))
    setTone('success')
    setMessage(`${app.name} added to your demo connections.`)
  }

  const saveIntegration = async e => {
    e.preventDefault()
    if (!configApp) return
    setSaving(true)
    try {
      const saved = await integrationsApi.upsert(configApp.name, {
        category: configApp.category,
        secret: secretDraft.trim() || undefined,
        is_connected: true,
      }, token)
      setConnected(curr => curr.includes(configApp.name) ? curr : [...curr, configApp.name])
      setSecretStatus(curr => ({ ...curr, [configApp.name]: saved.has_secret }))
      setTone('success')
      setMessage(saved.has_secret
        ? `${configApp.name} configuration saved; its secret is encrypted in agent-api.`
        : `${configApp.name} configuration saved in agent-api without a secret.`)
      setConfigApp(null)
      setSecretDraft('')
    } catch (err) {
      setTone('error')
      setMessage(err.message || 'Could not save integration.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <section className="db-dark-banner">
        <div>
          <span className="eyebrow dark"><Plug size={13} /> Connect Your Workspace</span>
          <h2>Bring your tools into the flow</h2>
          <p>Save integration credentials through agent-api. API secrets are encrypted server-side and never returned to browsers.</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 18, flexWrap: 'wrap' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#CBD5E1' }}><ShieldCheck size={15} color="#34D399" /> Server-side encrypted credentials</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {['G', '✣', 'N', 'H'].map(m => (
            <span key={m} style={{ width: 46, height: 46, borderRadius: 14, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.16)', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 18 }}>{m}</span>
          ))}
        </div>
      </section>

      <NoticeBanner tone={tone} message={message} onDismiss={() => setMessage('')} />

      <div className="db-kpi-grid three">
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Connected Apps</span><span className="db-kpi-icon tone-purple"><Plug size={16} /></span></div><div className="db-kpi-value">{loading ? '—' : connected.length}</div><div className="db-kpi-delta">{isAuthenticated ? 'Synced with agent-api' : 'Saved in demo browser'}</div></article>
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
                {secretStatus[app.name] ? (
                  <span className="chip" style={{ background: 'var(--color-success-soft)', color: 'var(--color-success-text)', fontWeight: 600, fontSize: 10.5 }}><KeyRound size={11} /> Key stored</span>
                ) : app.popular && (
                  <span className="chip" style={{ background: 'var(--color-primary-soft)', color: 'var(--color-primary)', fontWeight: 700, fontSize: 10.5 }}>POPULAR</span>
                )}
              </div>
              <h3 style={{ fontSize: 16, marginBottom: 3 }}>{app.name}</h3>
              <span style={{ fontSize: 12, color: 'var(--color-muted)', marginBottom: 10 }}>{app.category}</span>
              <p style={{ fontSize: 13, lineHeight: 1.55, flex: 1, marginBottom: 18 }}>{app.description}</p>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 14, borderTop: '1px solid var(--color-border-subtle)' }}>
                <StatusPill status={isConnected ? 'connected' : 'available'} label={isConnected ? 'Connected' : 'Available'} />
                <button type="button" className={`btn btn-xs ${isConnected ? 'btn-secondary' : 'btn-primary'}`} disabled={disconnecting === app.name} onClick={() => handleConnectClick(app)}>
                  {disconnecting === app.name ? 'Disconnecting...' : isConnected ? 'Disconnect' : <>Connect <ArrowRight size={12} /></>}
                </button>
              </div>
            </article>
          )
        })}
      </div>

      {visible.length === 0 && <div className="wf-panel"><EmptyState icon={Plug} title="No matching integrations" description="Try another search or category filter." /></div>}

      <Modal open={Boolean(configApp)} onClose={() => setConfigApp(null)} title={`Connect ${configApp?.name || ''}`} subtitle="Stored securely in agent-api with server-side encryption" icon={KeyRound} width={460}>
        <form onSubmit={saveIntegration} style={{ display: 'grid', gap: 14 }}>
          <div className="wf-field">
            <span>API Key / Token <small style={{ color: 'var(--color-muted)', fontWeight: 400 }}>(optional for preview)</small></span>
            <input className="wf-input" type="password" value={secretDraft} onChange={e => setSecretDraft(e.target.value)} placeholder={`Enter ${configApp?.name || ''} API key or token...`} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setConfigApp(null)}>Cancel</button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>{saving ? 'Saving...' : 'Connect Integration'}</button>
          </div>
        </form>
      </Modal>

      <div className="wf-proto-note"><CircleAlert size={15} /><span>{isAuthenticated ? <><strong>Integration credentials API active.</strong> Secrets are encrypted and kept server-side. Provider-specific live actions require an adapter in <code>agent-api</code>.</> : <><strong>Demo mode.</strong> Sign in to persist encrypted integration credentials through agent-api.</>}</span></div>
    </div>
  )
}
