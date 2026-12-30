import React, { useEffect, useState } from 'react'
import {
  ArrowRight, Bot, CircleAlert, CircleCheck, Database, FileText,
  Layers, MessageSquareText, Plus, Search, Sparkles, Trash2, Workflow, X
} from 'lucide-react'
import { sampleKnowledgeSources } from '../../data/platformData'
import { useAuth } from '../../context/AuthContext'
import { knowledgeApi } from '../../lib/api'
import { EmptyState, NoticeBanner, StatusPill } from '../../components/ui/Primitives'

export function KnowledgeBaseView({ onOpenAgents }) {
  const { isAuthenticated, token, initializing } = useAuth()
  const [sources, setSources] = useState(() => {
    if (token) return []
    try { return [...sampleKnowledgeSources, ...JSON.parse(window.localStorage.getItem('workforce-ai-knowledge') || '[]')] }
    catch { return sampleKnowledgeSources }
  })
  const [sourceType, setSourceType] = useState('')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All sources')
  const [websiteName, setWebsiteName] = useState('')
  const [websiteUrl, setWebsiteUrl] = useState('')
  const [textName, setTextName] = useState('')
  const [textContent, setTextContent] = useState('')
  const [notice, setNotice] = useState('')
  const [noticeTone, setNoticeTone] = useState('info')
  const [busy, setBusy] = useState(false)
  const [searchResults, setSearchResults] = useState(null)
  const [searching, setSearching] = useState(false)

  const mapSource = s => ({
    id: s.id,
    name: s.name,
    kind: s.kind,
    detail: s.detail,
    url: s.url,
    status: s.status,
    chunks: s.chunk_count,
    updated: s.created_at ? new Date(s.created_at).toLocaleDateString() : 'Just now',
    sample: false,
  })

  useEffect(() => {
    if (initializing) return
    if (!isAuthenticated || !token) {
      try { setSources([...sampleKnowledgeSources, ...JSON.parse(window.localStorage.getItem('workforce-ai-knowledge') || '[]')]) }
      catch { setSources(sampleKnowledgeSources) }
      return
    }
    let active = true
    setSources([])
    knowledgeApi.list(token)
      .then(rows => {
        if (!active) return
        if (!Array.isArray(rows)) {
          setNoticeTone('error')
          setNotice('agent-api returned an invalid knowledge sources response.')
          return
        }
        setSources(rows.map(mapSource))
      })
      .catch(err => {
        if (active) {
          setNoticeTone('error')
          setNotice(err.message || 'Could not load knowledge sources from agent-api.')
        }
      })
    return () => { active = false }
  }, [initializing, isAuthenticated, token])

  useEffect(() => {
    if (!isAuthenticated) {
      window.localStorage.setItem('workforce-ai-knowledge', JSON.stringify(sources.filter(s => !s.sample)))
    }
  }, [sources, isAuthenticated])

  const addFiles = async files => {
    const accepted = Array.from(files || []).filter(f => /\.(pdf|docx?|txt|md|csv|json|html)$/i.test(f.name))
    if (!accepted.length) { setNoticeTone('warning'); setNotice('Choose PDF, Word, text, Markdown, CSV, JSON, or HTML files.'); return }
    if (isAuthenticated && token) {
      setBusy(true)
      try {
        const uploaded = []
        for (const file of accepted) {
          uploaded.push(mapSource(await knowledgeApi.uploadFile(file, token)))
        }
        setSources(curr => [...uploaded, ...curr])
        setSourceType('')
        setNoticeTone('success')
        setNotice(`Uploaded and indexed ${uploaded.length} file(s) into Neon Postgres RAG chunks.`)
      } catch (err) {
        setNoticeTone('error')
        setNotice(err.message || 'Upload failed.')
      } finally {
        setBusy(false)
      }
      return
    }
    setSources(curr => [...curr, ...accepted.map((file, i) => ({
      id: `local-${Date.now()}-${i}`,
      name: file.name,
      kind: 'Document',
      detail: `${file.type || 'File'} · ${file.size > 1048576 ? `${(file.size / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(file.size / 1024))} KB`}`,
      status: 'Needs setup',
      chunks: '—',
      updated: 'Just added',
      sample: false,
    }))])
    setSourceType('')
    setNoticeTone('info')
    setNotice('Source added in demo mode. Sign in to index files server-side.')
  }

  const addWebsite = async e => {
    e.preventDefault()
    if (isAuthenticated && token) {
      setBusy(true)
      try {
        const created = await knowledgeApi.createWebsite(websiteName.trim() || undefined, websiteUrl.trim(), token)
        setSources(curr => [mapSource(created), ...curr])
        setWebsiteName(''); setWebsiteUrl(''); setSourceType('')
        setNoticeTone('success')
        setNotice('Website URL saved in agent-api. This API currently stores URL metadata; it does not crawl the page.')
      } catch (err) {
        setNoticeTone('error')
        setNotice(err.message || 'Could not add website.')
      } finally {
        setBusy(false)
      }
      return
    }
    try {
      const parsed = new URL(websiteUrl.trim())
      if (!['https:', 'http:'].includes(parsed.protocol)) throw new Error('URL')
      setSources(curr => [...curr, {
        id: `web-${Date.now()}`,
        name: websiteName.trim() || parsed.hostname,
        kind: 'Website',
        detail: parsed.href,
        url: parsed.href,
        status: 'Needs setup',
        chunks: '—',
        updated: 'Just added',
        sample: false,
      }])
      setWebsiteName(''); setWebsiteUrl(''); setSourceType('')
      setNoticeTone('info')
      setNotice('Website source added locally.')
    } catch { setNoticeTone('error'); setNotice('Enter a valid http or https website URL.') }
  }

  const addText = async e => {
    e.preventDefault()
    if (!textName.trim() || !textContent.trim()) return
    if (isAuthenticated && token) {
      setBusy(true)
      try {
        const created = await knowledgeApi.createText(textName.trim(), textContent.trim(), token)
        setSources(curr => [mapSource(created), ...curr])
        setTextName(''); setTextContent(''); setSourceType('')
        setNoticeTone('success')
        setNotice(`Text source indexed into ${created.chunk_count} searchable RAG chunk(s).`)
      } catch (err) {
        setNoticeTone('error')
        setNotice(err.message || 'Could not save text source.')
      } finally {
        setBusy(false)
      }
      return
    }
    setSources(curr => [...curr, {
      id: `text-${Date.now()}`,
      name: textName.trim(),
      kind: 'Text',
      detail: `${textContent.trim().length} characters`,
      content: textContent.trim(),
      status: 'Needs setup',
      chunks: '—',
      updated: 'Just added',
      sample: false,
    }])
    setTextName(''); setTextContent(''); setSourceType('')
    setNoticeTone('info')
    setNotice('Text source saved locally.')
  }

  const removeSource = async source => {
    if (isAuthenticated && token && typeof source.id === 'number') {
      try {
        await knowledgeApi.remove(source.id, token)
        setSources(curr => curr.filter(s => s.id !== source.id))
        setNoticeTone('info')
        setNotice(`Removed "${source.name}" and its chunks.`)
      } catch (err) {
        setNoticeTone('error')
        setNotice(err.message || 'Could not delete source.')
      }
      return
    }
    setSources(curr => curr.filter(s => s.id !== source.id))
  }

  const searchKnowledge = async () => {
    if (!query.trim()) return
    if (!isAuthenticated || !token) {
      setNoticeTone('info')
      setNotice('Sign in to search indexed knowledge with agent-api.')
      return
    }
    setSearching(true)
    setNotice('')
    try {
      const response = await knowledgeApi.search(query.trim(), token)
      if (!Array.isArray(response?.results)) throw new Error('agent-api returned an invalid knowledge search response.')
      setSearchResults(response.results)
      setNoticeTone('success')
      setNotice(`Found ${response.results.length} matching knowledge chunk(s).`)
    } catch (err) {
      setNoticeTone('error')
      setNotice(err.message || 'Knowledge search failed.')
    } finally {
      setSearching(false)
    }
  }

  const shown = sources.filter(s =>
    (filter === 'All sources' || s.kind === filter) &&
    `${s.name} ${s.kind} ${s.detail}`.toLowerCase().includes(query.toLowerCase())
  )
  const chunkCount = sources.reduce((sum, s) => sum + (Number(s.chunks) || 0), 0)
  const indexedCount = sources.filter(s => s.status === 'Indexed').length

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <section className="db-dark-banner">
        <div>
          <span className="eyebrow dark"><Database size={13} /> Retrieval Augmented Generation</span>
          <h2>Your knowledge, ready for agents</h2>
          <p>Bring trusted company documents, websites, and policies together so agents answer accurately with grounded context.</p>
        </div>
        <button type="button" className="btn btn-white" onClick={() => setSourceType(sourceType ? '' : 'choose')}>
          <Plus size={16} /> Add Source
        </button>
      </section>

      <div className="db-kpi-grid three">
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Knowledge Sources</span><span className="db-kpi-icon tone-purple"><Database size={16} /></span></div><div className="db-kpi-value">{sources.length}</div><div className="db-kpi-delta">{isAuthenticated ? 'Synced with agent-api' : 'Includes sample entries'}</div></article>
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Indexed Chunks</span><span className="db-kpi-icon tone-blue"><Layers size={16} /></span></div><div className="db-kpi-value">{chunkCount}</div><div className="db-kpi-delta">Stored in organization knowledge base</div></article>
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Index Status</span><span className="db-kpi-icon tone-green"><CircleCheck size={16} /></span></div><div className="db-kpi-value" style={{ fontSize: 22 }}>{sources.length === 0 ? 'No sources' : indexedCount > 0 ? 'Ready' : 'Needs setup'}</div><div className="db-kpi-delta">{indexedCount} indexed source(s)</div></article>
      </div>

      {sourceType && (
        <section className="wf-panel db-panel-pad" style={{ display: 'grid', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div><h3 style={{ fontSize: 16 }}>Add Knowledge Source</h3><p style={{ fontSize: 13 }}>Choose the format you want agents to reference.</p></div>
            <button type="button" className="icon-btn sm" onClick={() => setSourceType('')} aria-label="Close"><X size={15} /></button>
          </div>
          {sourceType === 'choose' ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
              <button type="button" className="method-card" style={{ padding: 20 }} onClick={() => setSourceType('files')}>
                <span className="db-kpi-icon tone-purple"><FileText size={18} /></span>
                <strong style={{ marginTop: 12, fontSize: 14 }}>Upload Documents</strong>
                <small style={{ fontSize: 12, color: 'var(--color-body)' }}>PDF, Word, TXT, MD, CSV</small>
              </button>
              <button type="button" className="method-card" style={{ padding: 20 }} onClick={() => setSourceType('website')}>
                <span className="db-kpi-icon tone-blue"><Workflow size={18} /></span>
                <strong style={{ marginTop: 12, fontSize: 14 }}>Save a Website URL</strong>
                <small style={{ fontSize: 12, color: 'var(--color-body)' }}>Store a reference to a help or docs page</small>
              </button>
              <button type="button" className="method-card" style={{ padding: 20 }} onClick={() => setSourceType('text')}>
                <span className="db-kpi-icon tone-cyan"><MessageSquareText size={18} /></span>
                <strong style={{ marginTop: 12, fontSize: 14 }}>Paste Text</strong>
                <small style={{ fontSize: 12, color: 'var(--color-body)' }}>Add policies or notes</small>
              </button>
            </div>
          ) : sourceType === 'files' ? (
            <label
              onDragOver={e => e.preventDefault()}
              onDrop={e => { e.preventDefault(); addFiles(e.dataTransfer.files) }}
              style={{ border: '2px dashed var(--color-border-strong)', borderRadius: 16, padding: 36, textAlign: 'center', cursor: 'pointer', display: 'grid', gap: 8, justifyItems: 'center', background: 'var(--color-bg)' }}
            >
              <input type="file" hidden multiple accept=".pdf,.doc,.docx,.txt,.md,.csv" onChange={e => addFiles(e.target.files)} />
              <span className="db-kpi-icon tone-primary" style={{ width: 44, height: 44 }}><FileText size={20} /></span>
              <strong>Drop files here or click to browse</strong>
              <small style={{ color: 'var(--color-body)' }}>PDF, DOC, DOCX, TXT, MD, or CSV</small>
            </label>
          ) : sourceType === 'website' ? (
            <form onSubmit={addWebsite} style={{ display: 'grid', gap: 12, maxWidth: 520 }}>
              <div className="wf-field"><span>Source name (optional)</span><input className="wf-input" value={websiteName} onChange={e => setWebsiteName(e.target.value)} placeholder="Product documentation" /></div>
              <div className="wf-field"><span>Website URL</span><input className="wf-input" required type="url" value={websiteUrl} onChange={e => setWebsiteUrl(e.target.value)} placeholder="https://help.example.com" /></div>
              <button type="submit" className="btn btn-primary btn-sm" style={{ justifySelf: 'start' }} disabled={busy}><Plus size={14} /> {busy ? 'Saving...' : 'Add website'}</button>
            </form>
          ) : (
            <form onSubmit={addText} style={{ display: 'grid', gap: 12, maxWidth: 620 }}>
              <div className="wf-field"><span>Source title</span><input className="wf-input" required value={textName} onChange={e => setTextName(e.target.value)} placeholder="Refund policy" /></div>
              <div className="wf-field"><span>Content</span><textarea className="wf-textarea" required rows="4" value={textContent} onChange={e => setTextContent(e.target.value)} placeholder="Paste trusted company information..." /></div>
              <button type="submit" className="btn btn-primary btn-sm" style={{ justifySelf: 'start' }} disabled={busy}><Plus size={14} /> {busy ? 'Saving...' : 'Save text source'}</button>
            </form>
          )}
        </section>
      )}

      <NoticeBanner tone={noticeTone} message={notice} onDismiss={() => setNotice('')} />

      <div className="db-overview-top">
        <section className="wf-panel" style={{ overflow: 'hidden' }}>
          <div className="wf-panel-head" style={{ padding: '18px 20px', marginBottom: 0, borderBottom: '1px solid var(--color-border-subtle)' }}>
            <div><h3>Sources</h3><p>Documents, sites, and notes available to your workspace.</p></div>
            <button type="button" className="btn btn-secondary btn-sm" disabled={!query.trim() || searching} onClick={searchKnowledge}>
              <Search size={14} /> {searching ? 'Searching...' : 'Search Knowledge'}
            </button>
          </div>
          <div style={{ padding: '12px 20px', display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
            <label className="wf-search" style={{ flex: '1 1 200px', maxWidth: 280 }}><Search size={14} /><input value={query} onChange={e => { setQuery(e.target.value); setSearchResults(null) }} placeholder="Search sources or indexed content..." /></label>
            <div className="wf-filter-pills">
              {['All sources', 'Document', 'Website', 'Text'].map(val => (
                <button key={val} type="button" className={filter === val ? 'selected' : ''} onClick={() => setFilter(val)}>{val}</button>
              ))}
            </div>
          </div>
          {searchResults && (
            <div style={{ padding: '0 20px 14px', display: 'grid', gap: 8 }}>
              <strong style={{ fontSize: 13, color: 'var(--color-heading)' }}>Backend search results</strong>
              {searchResults.length ? searchResults.map(result => {
                const source = sources.find(item => item.id === result.source_id)
                return (
                  <article key={result.id} className="wf-panel db-panel-pad" style={{ padding: 12 }}>
                    <strong style={{ fontSize: 12.5 }}>{source?.name || 'Knowledge source'} · chunk {result.chunk_index + 1}</strong>
                    <p style={{ fontSize: 12.5, lineHeight: 1.5, marginTop: 5 }}>{result.content}</p>
                  </article>
                )
              }) : <p style={{ fontSize: 12.5, color: 'var(--color-muted)' }}>No matching chunks found.</p>}
            </div>
          )}
          <div className="wf-table-wrap">
            <table className="wf-table">
              <thead><tr><th>Source</th><th>Type</th><th>Status</th><th>Chunks</th><th>Updated</th><th /></tr></thead>
              <tbody>
                {shown.map(s => (
                  <tr key={s.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span className={`db-kpi-icon tone-${s.kind === 'Website' ? 'blue' : s.kind === 'Text' ? 'cyan' : 'purple'}`} style={{ width: 32, height: 32 }}>
                          {s.kind === 'Website' ? <Workflow size={15} /> : s.kind === 'Text' ? <MessageSquareText size={15} /> : <FileText size={15} />}
                        </span>
                        <div><strong style={{ display: 'block', color: 'var(--color-heading)', fontSize: 13.5 }}>{s.name}</strong><small style={{ color: 'var(--color-muted)', fontSize: 12 }}>{s.detail}</small></div>
                      </div>
                    </td>
                    <td>{s.kind}</td>
                    <td><StatusPill status={s.status === 'Indexed' ? 'active' : s.sample ? 'sample' : 'pending'} label={s.status} /></td>
                    <td>{s.chunks}</td>
                    <td style={{ color: 'var(--color-muted)' }}>{s.updated}</td>
                    <td>
                      {!s.sample && (
                        <button type="button" className="icon-btn sm" aria-label={`Delete ${s.name}`} onClick={() => removeSource(s)}>
                          <Trash2 size={14} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {shown.length === 0 && <EmptyState icon={Database} title="No sources found" description="Try another search or add a new knowledge source." />}
          </div>
        </section>

        <aside style={{ display: 'grid', gap: 16, alignContent: 'start' }}>
          <section className="wf-panel db-panel-pad" style={{ display: 'grid', gap: 14 }}>
            <span className="db-kpi-icon tone-primary"><Sparkles size={17} /></span>
            <h3 style={{ fontSize: 16 }}>How RAG works</h3>
            <p style={{ fontSize: 13.5, lineHeight: 1.55 }}>Retrieval Augmented Generation pulls verified passages from your knowledge sources and passes them as context to your agents.</p>
            <div style={{ display: 'grid', gap: 10 }}>
              {[['1', 'Import', 'Upload docs, URLs, or notes'], ['2', 'Index', 'Split & embed text vectors'], ['3', 'Retrieve', 'Ground every agent answer']].map(([n, t, d]) => (
                <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 10, background: 'var(--color-bg)' }}>
                  <span className="chip" style={{ background: 'var(--color-primary-soft)', color: 'var(--color-primary)', fontWeight: 700 }}>{n}</span>
                  <div><strong style={{ display: 'block', fontSize: 13, color: 'var(--color-heading)' }}>{t}</strong><small style={{ fontSize: 12, color: 'var(--color-body)' }}>{d}</small></div>
                </div>
              ))}
            </div>
          </section>

          <section className="wf-panel db-panel-pad" style={{ display: 'grid', gap: 10 }}>
            <span className="db-kpi-icon tone-cyan"><Bot size={17} /></span>
            <h3 style={{ fontSize: 16 }}>Connect to agents</h3>
            <p style={{ fontSize: 13 }}>Assign approved sources to specific agents inside AI Agent Studio.</p>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onOpenAgents}>Open AI Agent Studio <ArrowRight size={14} /></button>
          </section>
        </aside>
      </div>

      <div className="wf-proto-note"><CircleAlert size={15} /><span>{isAuthenticated ? <><strong>Knowledge API connected.</strong> File and text sources are chunked and searched by agent-api. Website entries currently store URL metadata without crawling page content.</> : <><strong>Demo knowledge workspace.</strong> Sources stay in this browser. Sign in to upload, index, and search through agent-api.</>}</span></div>
    </div>
  )
}
