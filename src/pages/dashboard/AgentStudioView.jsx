import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowLeft, ArrowRight, BookOpen, Bot, Check, CircleAlert, CircleCheck,
  Database, FileText, LayoutDashboard, Menu, MessageSquareText, Plug, Plus,
  ScrollText, Search, Sparkles, Trash2, Users, Workflow, X, Zap, CircleHelp, ShieldCheck, Globe2
} from 'lucide-react'
import { agentTemplates } from '../../data/platformData'
import { API_BASE_URL, agentsApi } from '../../lib/api'
import { useAuth } from '../../context/AuthContext'
import { AgentStatusCard } from '../../components/ai/AgentStatusCard'
import { EmptyState, Skeleton, StatusPill } from '../../components/ui/Primitives'

function AgentFlowBuilder({ nodes, setNodes }) {
  const [selectedId, setSelectedId] = useState('agent')
  const palette = [
    { type: 'Trigger', hint: 'Start the flow', icon: Zap, tone: 'green' },
    { type: 'AI Agent', hint: 'Reason and respond', icon: Bot, tone: 'purple' },
    { type: 'Tool', hint: 'Call an action', icon: Plug, tone: 'blue' },
    { type: 'Knowledge', hint: 'Search company data', icon: Database, tone: 'cyan' },
    { type: 'Decision', hint: 'Branch by condition', icon: CircleHelp, tone: 'orange' },
    { type: 'Human Review', hint: 'Ask a person', icon: Users, tone: 'purple' },
  ]
  const addNode = type => {
    const id = `${type.toLowerCase().replaceAll(' ', '-')}-${Date.now()}`
    const node = { id, type, title: type, description: `Configure ${type.toLowerCase()} step` }
    setNodes(curr => {
      const endIdx = curr.findIndex(n => n.type === 'End')
      return endIdx < 0 ? [...curr, node] : [...curr.slice(0, endIdx), node, ...curr.slice(endIdx)]
    })
    setSelectedId(id)
  }
  const selected = nodes.find(n => n.id === selectedId) || nodes[0]
  const updateNode = (key, val) => setNodes(curr => curr.map(n => n.id === selectedId ? { ...n, [key]: val } : n))
  const removeNode = id => {
    setNodes(curr => curr.filter(n => n.id !== id))
    if (selectedId === id) setSelectedId('agent')
  }
  const iconFor = type => palette.find(p => p.type === type)?.icon || (type === 'End' ? Check : Workflow)

  return (
    <div className="wf-builder-shell">
      <div className="wf-builder-body">
        <aside className="wf-builder-palette">
          <strong style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-muted)' }}>Nodes Library</strong>
          {palette.map(({ type, hint, icon: Icon, tone }) => (
            <button key={type} type="button" className="wf-palette-node" onClick={() => addNode(type)}>
              <span className={`db-kpi-icon tone-${tone}`} style={{ width: 30, height: 30 }}><Icon size={14} /></span>
              <span style={{ flex: 1 }}><strong>{type}</strong><small>{hint}</small></span>
              <Plus size={14} color="#94A3B8" />
            </button>
          ))}
        </aside>

        <div className="agent-flow-stack">
          {nodes.map((node, index) => {
            const Icon = iconFor(node.type)
            return (
              <React.Fragment key={node.id}>
                <button
                  type="button"
                  className={`agent-flow-item ${selectedId === node.id ? 'selected' : ''}`}
                  onClick={() => setSelectedId(node.id)}
                >
                  <span className="db-kpi-icon tone-primary" style={{ width: 32, height: 32 }}><Icon size={15} /></span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <strong style={{ display: 'block', fontSize: 13.5, color: 'var(--color-heading)' }}>{node.title}</strong>
                    <small style={{ display: 'block', fontSize: 12, color: 'var(--color-body)' }}>{node.description}</small>
                  </div>
                  {node.type !== 'Trigger' && node.type !== 'End' && (
                    <span
                      role="button"
                      tabIndex={0}
                      className="icon-btn sm"
                      onClick={e => { e.stopPropagation(); removeNode(node.id) }}
                      aria-label={`Remove ${node.title}`}
                    >
                      <X size={13} />
                    </span>
                  )}
                </button>
                {index < nodes.length - 1 && <div className="agent-flow-connector" />}
              </React.Fragment>
            )
          })}
        </div>

        <aside className="wf-builder-props">
          <h3 style={{ fontSize: 14 }}>Node Settings</h3>
          {selected ? (
            <>
              <div className="wf-field">
                <span>Node title</span>
                <input className="wf-input" value={selected.title} onChange={e => updateNode('title', e.target.value)} maxLength="50" />
              </div>
              <div className="wf-field">
                <span>Instructions</span>
                <textarea className="wf-textarea" rows="4" value={selected.description} onChange={e => updateNode('description', e.target.value)} maxLength="240" />
              </div>
              <p className="wf-hint">Nodes execute sequentially. Connect a runtime to enable live API calls.</p>
            </>
          ) : <p className="wf-hint">Select a node to configure.</p>}
        </aside>
      </div>
    </div>
  )
}

export function AgentCreationPage({ initialName = '', initialRole = 'Customer support', initialInstructions = '', saving = false, onCancel, onCreate, onNotice }) {
  const [method, setMethod] = useState(initialName ? 'form' : 'choose')
  const [name, setName] = useState(initialName)
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState(initialRole)
  const [provider, setProvider] = useState('OpenAI')
  const [model, setModel] = useState('gpt-4o-mini')
  const [rolePrompt, setRolePrompt] = useState('')
  const [instructions, setInstructions] = useState(initialInstructions)
  const [toolChoice, setToolChoice] = useState('')
  const [tools, setTools] = useState([])
  const [examples, setExamples] = useState('')
  const [featureSearch, setFeatureSearch] = useState('')
  const [features, setFeatures] = useState({ 'Knowledge Base': true, 'Short Term Memory': true, 'Long Term Memory': false, Humanizer: false, Reflection: false })
  const [flowNodes, setFlowNodes] = useState([
    { id: 'start', type: 'Trigger', title: 'Start', description: 'Receive a request or event' },
    { id: 'agent', type: 'AI Agent', title: 'Agent reasoning', description: 'Understand the task and follow instructions' },
    { id: 'end', type: 'End', title: 'Complete', description: 'Return the result' },
  ])

  const addTool = () => { if (toolChoice && !tools.includes(toolChoice)) setTools(c => [...c, toolChoice]); setToolChoice('') }
  const toggleFeature = label => setFeatures(c => ({ ...c, [label]: !c[label] }))
  const submit = e => {
    e.preventDefault()
    onCreate({
      name,
      description,
      role: category,
      creationMethod: method === 'flow' ? 'flow' : 'form',
      provider,
      model,
      rolePrompt,
      instructions: instructions || description,
      tools,
      features,
      examples,
      workflow: method === 'flow' ? flowNodes : [],
    })
  }
  const featureLabels = Object.keys(features).filter(label => label !== 'Reflection' && label.toLowerCase().includes(featureSearch.toLowerCase()))

  if (method === 'choose') {
    return (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="db-toolbar">
          <button type="button" className="btn btn-ghost btn-sm" onClick={onCancel}><ArrowLeft size={15} /> Back to AI Agent Studio</button>
        </div>
        <div style={{ textAlign: 'center', maxWidth: 560, margin: '12px auto 32px' }}>
          <span className="db-kpi-icon tone-primary" style={{ width: 48, height: 48, margin: '0 auto 14px' }}><Bot size={24} /></span>
          <h2 style={{ fontSize: 24, marginBottom: 8 }}>How would you like to build your agent?</h2>
          <p>Start with a guided configuration form or design a multi-step flow visually.</p>
        </div>
        <div className="method-cards-grid">
          <button type="button" className="method-card" onClick={() => setMethod('form')}>
            <span className="db-kpi-icon tone-primary" style={{ width: 44, height: 44 }}><FileText size={20} /></span>
            <h3>Configure manually</h3>
            <p>Fill in agent identity, select an LLM model, write instructions, and attach tools, memory, and RAG knowledge.</p>
            <span className="chip" style={{ color: 'var(--color-primary)', background: 'var(--color-primary-soft)' }}>Best for quick setup</span>
          </button>
          <button type="button" className="method-card" onClick={() => setMethod('flow')}>
            <span className="db-kpi-icon tone-cyan" style={{ width: 44, height: 44 }}><Workflow size={20} /></span>
            <h3>Build with AI Flow</h3>
            <p>Visually compose triggers, reasoning nodes, tool actions, decisions, and human approvals into one agent flow.</p>
            <span className="chip" style={{ color: '#0891B2', background: 'var(--color-ai-cyan-soft)' }}>Best for multi-step agents</span>
          </button>
        </div>
        <p className="wf-hint" style={{ textAlign: 'center', marginTop: 22 }}>
          Both options save directly to your organization in <code>agent-api</code> (or locally in demo mode).
        </p>
      </motion.div>
    )
  }

  if (method === 'flow') {
    return (
      <form onSubmit={submit} style={{ display: 'grid', gap: 18 }}>
        <div className="db-toolbar">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setMethod('choose')}><ArrowLeft size={15} /> Choose another method</button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNotice(`Live API endpoint: POST ${API_BASE_URL}/agents (Bearer token required)`)}>&lt;/&gt; Agent API</button>
        </div>
        <div className="wf-panel db-panel-pad" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
          <div className="wf-field"><span>Agent name</span><input className="wf-input" required maxLength="48" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Customer Support Agent" /></div>
          <div className="wf-field"><span>Purpose</span><input className="wf-input" required value={description} onChange={e => setDescription(e.target.value)} placeholder="What should this agent accomplish?" /></div>
          <div className="wf-field">
            <span>Category</span>
            <select className="wf-select" value={category} onChange={e => setCategory(e.target.value)}>
              <option>Customer support</option><option>Sales</option><option>Human resources</option><option>Finance</option><option>Operations</option><option>Education</option><option>Other</option>
            </select>
          </div>
        </div>
        <AgentFlowBuilder nodes={flowNodes} setNodes={setFlowNodes} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <span className="wf-hint" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><CircleAlert size={14} /> Flow order and node settings are saved with this agent.</span>
          <button type="submit" className="btn btn-primary" disabled={saving || !name.trim() || !description.trim()}><Bot size={16} /> {saving ? 'Creating...' : 'Create Agent from Flow'}</button>
        </div>
      </form>
    )
  }

  return (
    <form onSubmit={submit} style={{ display: 'grid', gap: 18 }}>
      <div className="db-toolbar">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setMethod('choose')}><ArrowLeft size={15} /> Choose another method</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNotice('Agent API details will be available after the backend is connected.')}>&lt;/&gt; Agent API</button>
      </div>

      <div className="studio-create-grid">
        <section className="wf-panel db-panel-pad" style={{ display: 'grid', gap: 16 }}>
          <div className="wf-field"><span>Agent Name</span><input className="wf-input" autoFocus required maxLength="48" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Executive Briefing Agent" /></div>
          <div className="wf-field"><span>Description</span><textarea className="wf-textarea" required rows="2" maxLength="240" value={description} onChange={e => setDescription(e.target.value)} placeholder="What does this agent accomplish?" /></div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12 }}>
            <div className="wf-field">
              <span>Category</span>
              <select className="wf-select" value={category} onChange={e => setCategory(e.target.value)}>
                <option>Customer support</option><option>Sales</option><option>Human resources</option><option>Finance</option><option>Operations</option><option>Education</option><option>Other</option>
              </select>
            </div>
            <div className="wf-field">
              <span>LLM Provider</span>
              <select className="wf-select" value={provider} onChange={e => {
                const v = e.target.value; setProvider(v)
                setModel(v === 'OpenAI' ? 'gpt-4o-mini' : v === 'Anthropic' ? 'claude-3-5-sonnet' : 'gemini-2.0-flash')
              }}>
                <option>OpenAI</option><option>Anthropic</option><option>Google</option>
              </select>
            </div>
            <div className="wf-field">
              <span>LLM Model</span>
              <select className="wf-select" value={model} onChange={e => setModel(e.target.value)}>
                {provider === 'OpenAI' ? <><option>gpt-4o-mini</option><option>gpt-4.1-mini</option></> : provider === 'Anthropic' ? <><option>claude-3-5-sonnet</option><option>claude-3-5-haiku</option></> : <><option>gemini-2.0-flash</option><option>gemini-2.5-flash</option></>}
              </select>
            </div>
          </div>

          <div className="wf-field"><span>Agent Role</span><input className="wf-input" value={rolePrompt} onChange={e => setRolePrompt(e.target.value)} placeholder="You are a helpful assistant for..." /></div>

          <div className="wf-field">
            <span>Agent Instructions</span>
            <textarea className="wf-textarea" required rows="7" maxLength="4000" value={instructions} onChange={e => setInstructions(e.target.value)} placeholder={'1. Understand the request.\n2. Use only approved company knowledge.\n3. Escalate sensitive decisions to a human.'} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
              <button type="button" className="btn btn-secondary btn-xs" onClick={() => onNotice('Instruction enhancement requires a connected model provider.')}><Sparkles size={13} /> Improve with AI</button>
              <small className="wf-hint">{instructions.length}/4000</small>
            </div>
          </div>

          <div className="wf-field">
            <span>Tool Configuration</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <select className="wf-select" aria-label="Select a tool" value={toolChoice} onChange={e => setToolChoice(e.target.value)}>
                <option value="">Select a tool</option>
                <option>Gmail</option><option>Slack</option><option>HubSpot</option><option>Google Calendar</option><option>HTTP Request</option><option>Knowledge Search</option>
              </select>
              <button type="button" className="btn btn-secondary" onClick={addTool} disabled={!toolChoice}><Plus size={15} /> Add</button>
            </div>
            {tools.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                {tools.map(tool => (
                  <button key={tool} type="button" className="chip" onClick={() => setTools(curr => curr.filter(t => t !== tool))}>
                    {tool} <X size={12} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="wf-field"><span>Examples (Optional)</span><textarea className="wf-textarea" rows="2" value={examples} onChange={e => setExamples(e.target.value)} placeholder="Example user request and ideal agent reply" /></div>
        </section>

        <aside className="wf-panel db-panel-pad" style={{ display: 'grid', gap: 12 }}>
          <label className="wf-search"><Search size={14} /><input value={featureSearch} onChange={e => setFeatureSearch(e.target.value)} placeholder="Search capabilities..." /></label>
          <strong style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-muted)' }}>Memory & Knowledge</strong>
          {featureLabels.map(label => (
            <div key={label} className="settings-switch-row" style={{ padding: '8px 0' }}>
              <span><strong style={{ fontSize: 13 }}>{label}</strong><small style={{ fontSize: 11.5 }}>{label === 'Knowledge Base' ? 'Ground answers in RAG sources' : label.includes('Memory') ? 'Retain conversation context' : 'Refine tone'}</small></span>
              <button type="button" role="switch" aria-checked={features[label]} className={`wf-switch ${features[label] ? 'on' : ''}`} onClick={() => toggleFeature(label)}><i /></button>
            </div>
          ))}
          <strong style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-muted)', marginTop: 6 }}>Responsible AI</strong>
          <div className="settings-switch-row" style={{ padding: '8px 0' }}>
            <span><strong style={{ fontSize: 13 }}>Reflection</strong><small style={{ fontSize: 11.5 }}>Verify output before reply</small></span>
            <button type="button" role="switch" aria-checked={features.Reflection} className={`wf-switch ${features.Reflection ? 'on' : ''}`} onClick={() => toggleFeature('Reflection')}><i /></button>
          </div>
        </aside>

        <aside className="wf-panel db-panel-pad" style={{ display: 'grid', gap: 16 }}>
          <span className="db-kpi-icon tone-primary" style={{ width: 42, height: 42 }}><Zap size={20} /></span>
          <h3 style={{ fontSize: 17 }}>Launch Checklist</h3>
          <ol style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 12, fontSize: 13 }}>
            <li style={{ display: 'flex', gap: 10 }}><span className="chip">1</span><div><strong>Model & Role</strong><p style={{ fontSize: 12 }}>Select LLM and instructions.</p></div></li>
            <li style={{ display: 'flex', gap: 10 }}><span className="chip">2</span><div><strong>Connect Tools</strong><p style={{ fontSize: 12 }}>Attach Slack, CRM, or Calendar.</p></div></li>
            <li style={{ display: 'flex', gap: 10 }}><span className="chip">3</span><div><strong>Memory & RAG</strong><p style={{ fontSize: 12 }}>Ground with company docs.</p></div></li>
          </ol>
          <button type="submit" className="btn btn-primary" disabled={saving || !name.trim() || !instructions.trim()}>
            <Bot size={16} /> {saving ? 'Creating...' : 'Create Agent'}
          </button>
        </aside>
      </div>
    </form>
  )
}

export function AgentsStudioView({ agents, loading = false, onToggle, onUpdate, onDelete, onCreate, onNotice }) {
  const { isAuthenticated, token } = useAuth()
  const [mode, setMode] = useState('catalog') // 'catalog' | 'templates' | 'editor'
  const [selectedName, setSelectedName] = useState(agents[0]?.name || '')
  const [tab, setTab] = useState('configure')
  const [search, setSearch] = useState('')
  const [templateCategory, setTemplateCategory] = useState('All')
  const [selectedTemplateName, setSelectedTemplateName] = useState(agentTemplates[0].name)
  const [category, setCategory] = useState('All Categories')
  const [statusFilter, setStatusFilter] = useState('All Status')
  const [layout, setLayout] = useState('grid')
  const [draft, setDraft] = useState(null)
  const [testInput, setTestInput] = useState('')
  const [testMessages, setTestMessages] = useState([])
  const [testSending, setTestSending] = useState(false)
  const [testNotice, setTestNotice] = useState('')
  const [agentRuns, setAgentRuns] = useState([])
  const [runsLoading, setRunsLoading] = useState(false)
  const [deploymentName, setDeploymentName] = useState('')
  const [personality, setPersonality] = useState('Analytical')
  const [allowedDomains, setAllowedDomains] = useState(['northstar.example'])
  const [domainInput, setDomainInput] = useState('')
  const [allowAllDomains, setAllowAllDomains] = useState(false)

  const selected = agents.find(a => a.name === selectedName) || agents[0]
  useEffect(() => {
    if (selected) {
      setDraft({
        name: selected.name,
        role: selected.role,
        model: selected.model || 'gpt-4o-mini',
        instructions: selected.instructions || '',
      })
      setDeploymentName(selected.deployment?.name || selected.name)
      setPersonality(selected.deployment?.personality || 'Analytical')
      setAllowedDomains(selected.deployment?.allowedDomains || ['northstar.example'])
      setAllowAllDomains(Boolean(selected.deployment?.allowAllDomains))
    }
  }, [selectedName])

  // Load persisted memory messages & execution logs when editing a live backend agent
  useEffect(() => {
    if (mode !== 'editor' || !isAuthenticated || !token || !selected?.id) return
    let active = true
    if (tab === 'test' || tab === 'deploy') {
      agentsApi.messages(selected.id, 'playground', token)
        .then(rows => {
          if (active && Array.isArray(rows)) {
            setTestMessages(rows.map(m => ({ role: m.role === 'assistant' ? 'agent' : 'user', text: m.content })))
          }
        })
        .catch(() => {})
    }
    if (tab === 'logs') {
      setRunsLoading(true)
      agentsApi.runs(selected.id, token)
        .then(rows => { if (active && Array.isArray(rows)) setAgentRuns(rows) })
        .catch(() => {})
        .finally(() => { if (active) setRunsLoading(false) })
    }
    return () => { active = false }
  }, [mode, tab, selected?.id, isAuthenticated, token])

  const openAgent = (agent, nextTab = 'configure') => {
    setSelectedName(agent.name)
    setTab(nextTab)
    setTestNotice('')
    setMode('editor')
  }

  const saveConfig = e => {
    e.preventDefault()
    if (!draft?.name.trim() || !draft?.instructions.trim()) return
    onUpdate(selected.name, { name: draft.name.trim(), role: draft.role, model: draft.model, instructions: draft.instructions.trim() })
    setSelectedName(draft.name.trim())
    setTestNotice('Configuration saved.')
  }

  const runLiveTurn = async prompt => {
    setTestMessages(curr => [...curr, { role: 'user', text: prompt }])
    setTestInput('')
    if (isAuthenticated && token && selected?.id) {
      setTestSending(true)
      try {
        const res = await agentsApi.chat(selected.id, prompt, 'playground', token)
        setTestMessages(curr => [...curr, { role: 'agent', text: res.reply, meta: res }])
        setTestNotice(res.gateway_live
          ? `Live response (${res.duration_ms}ms · ${res.tokens} tokens · ${res.rag_chunks_used} RAG chunks)`
          : `Saved run (${res.run_id}) — Neon AI Gateway returned fallback.`)
      } catch (err) {
        setTestMessages(curr => [...curr, { role: 'agent', text: `Error: ${err.message}` }])
      } finally {
        setTestSending(false)
      }
      return
    }
    setTestMessages(curr => [
      ...curr,
      { role: 'agent', text: `[Simulated preview — ${selected.model || 'gpt-4o-mini'}] Received: "${prompt}". Sign in to execute live via Neon AI Gateway.` },
    ])
    setTestNotice('Preview message logged.')
  }

  const sendTest = e => {
    e.preventDefault()
    if (!testInput.trim() || testSending) return
    runLiveTurn(testInput.trim())
  }

  const sendDeploymentPreview = e => {
    e.preventDefault()
    if (!testInput.trim() || testSending) return
    runLiveTurn(testInput.trim())
  }

  const resetChat = async () => {
    setTestMessages([])
    if (isAuthenticated && token && selected?.id) {
      await agentsApi.clearMessages(selected.id, 'playground', token).catch(() => {})
      setTestNotice('Playground memory cleared.')
    }
  }
  const addDeploymentDomain = e => {
    if (e.key !== 'Enter') return
    e.preventDefault()
    const domain = domainInput.trim().replace(/^https?:\/\//, '').replace(/\/$/, '').toLowerCase()
    if (domain && !allowedDomains.includes(domain)) setAllowedDomains(curr => [...curr, domain])
    setDomainInput('')
  }
  const saveDeployment = () => {
    if (!deploymentName.trim()) { setTestNotice('Add a deployment name before saving.'); return }
    if (!allowAllDomains && allowedDomains.length === 0) { setTestNotice('Add an allowed domain or enable all domains to continue.'); return }
    onUpdate(selected.name, { deployed: true, deployment: { name: deploymentName.trim(), personality, model: selected.model || 'gpt-4o-mini', allowedDomains, allowAllDomains } })
    setTestNotice('Deployment settings saved.')
  }

  if (mode === 'templates') {
    const templateCategories = ['All', 'Customer Support', 'Education', 'Outreach', 'Receptionist', 'Sales', 'Operations', 'Finance']
    const visibleTemplates = agentTemplates.filter(t => (templateCategory === 'All' || t.category === templateCategory) && `${t.name} ${t.role} ${t.description}`.toLowerCase().includes(search.toLowerCase()))
    const selectedTpl = agentTemplates.find(t => t.name === selectedTemplateName) || agentTemplates[0]
    const SelectedIcon = selectedTpl.icon

    return (
      <div style={{ display: 'grid', gap: 18 }}>
        <div className="db-toolbar">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setMode('catalog')}><ArrowLeft size={15} /> Back to My Agents</button>
          <span className="eyebrow"><BookOpen size={13} /> Agent Marketplace</span>
        </div>

        <div className="tpl-gallery-grid">
          <section className="wf-panel db-panel-pad" style={{ display: 'grid', gap: 14 }}>
            <label className="wf-search"><Search size={15} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search templates..." /></label>
            <div className="wf-filter-pills">
              {templateCategories.map(c => (
                <button key={c} type="button" className={templateCategory === c ? 'selected' : ''} onClick={() => setTemplateCategory(c)}>{c}</button>
              ))}
            </div>
            <div style={{ display: 'grid', gap: 8, maxHeight: 520, overflowY: 'auto' }}>
              {visibleTemplates.map(tpl => {
                const Icon = tpl.icon
                return (
                  <button key={tpl.name} type="button" className={`tpl-item ${selectedTemplateName === tpl.name ? 'selected' : ''}`} onClick={() => setSelectedTemplateName(tpl.name)}>
                    <span className={`db-kpi-icon tone-${tpl.color}`}><Icon size={17} /></span>
                    <div style={{ flex: 1 }}>
                      <strong style={{ display: 'block', fontSize: 13.5, color: 'var(--color-heading)' }}>{tpl.name}</strong>
                      <small style={{ display: 'block', fontSize: 12, color: 'var(--color-body)', margin: '2px 0 6px' }}>{tpl.description}</small>
                      <span className="chip">{tpl.role}</span>
                    </div>
                  </button>
                )
              })}
              {visibleTemplates.length === 0 && <EmptyState icon={Search} title="No matching templates" description="Try a different keyword or category." />}
            </div>
          </section>

          <section className="wf-panel db-panel-pad" style={{ display: 'grid', gap: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span className={`db-kpi-icon tone-${selectedTpl.color}`} style={{ width: 42, height: 42 }}><SelectedIcon size={20} /></span>
                <div>
                  <h2 style={{ fontSize: 18 }}>{selectedTpl.name}</h2>
                  <p style={{ fontSize: 12.5 }}>{selectedTpl.role} template</p>
                </div>
              </div>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => { setMode('catalog'); onCreate(selectedTpl) }}>
                Use template <ArrowRight size={14} />
              </button>
            </div>

            <div className="agent-flow-stack" style={{ borderRadius: 16, border: '1px solid var(--color-border)', minHeight: 310 }}>
              <div className="agent-flow-item"><span className="db-kpi-icon tone-green"><Zap size={15} /></span><div><strong style={{ fontSize: 13 }}>Trigger</strong><small style={{ display: 'block', fontSize: 11.5 }}>Inbound request received</small></div></div>
              <div className="agent-flow-connector" />
              <div className="agent-flow-item selected"><span className="db-kpi-icon tone-primary"><Bot size={15} /></span><div><strong style={{ fontSize: 13 }}>{selectedTpl.name}</strong><small style={{ display: 'block', fontSize: 11.5 }}>Analyze intent & execute</small></div></div>
              <div className="agent-flow-connector" />
              <div className="agent-flow-item"><span className="db-kpi-icon tone-cyan"><Users size={15} /></span><div><strong style={{ fontSize: 13 }}>Human Review (Optional)</strong><small style={{ display: 'block', fontSize: 11.5 }}>Escalate sensitive actions</small></div></div>
              <div className="agent-flow-connector" />
              <div className="agent-flow-item"><span className="db-kpi-icon tone-green"><Check size={15} /></span><div><strong style={{ fontSize: 13 }}>Complete</strong><small style={{ display: 'block', fontSize: 11.5 }}>Deliver response & log run</small></div></div>
            </div>

            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: 12.5, color: 'var(--color-body)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><CircleCheck size={14} color="#16A34A" /> Starter instructions</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><CircleCheck size={14} color="#16A34A" /> Recommended role</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><CircleCheck size={14} color="#16A34A" /> Workflow outline</span>
            </div>
          </section>
        </div>
      </div>
    )
  }

  if (mode === 'editor' && selected) {
    return (
      <div style={{ display: 'grid', gap: 16 }}>
        <div className="db-toolbar">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setMode('catalog')}><ArrowLeft size={15} /> Back to My Agents</button>
          <div className="db-toolbar-group">
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => onToggle(selected.name)}>
              {selected.status === 'Active' ? 'Pause Agent' : 'Activate Agent'}
            </button>
            {onDelete && (
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => { onDelete(selected); setMode('catalog') }}
              >
                <Trash2 size={14} /> Delete
              </button>
            )}
          </div>
        </div>

        <section className="wf-panel" style={{ overflow: 'hidden' }}>
          <div className="studio-editor-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span className="db-kpi-icon tone-primary" style={{ width: 44, height: 44 }}><Bot size={21} /></span>
              <div>
                <h2 style={{ fontSize: 20 }}>{selected.name}</h2>
                <p style={{ fontSize: 13 }}>Configure behavior, test responses, inspect logs, and deploy.</p>
              </div>
            </div>
            <StatusPill status={selected.status} />
          </div>

          <div className="studio-editor-tabs" role="tablist">
            {[
              ['configure', '1', 'Configure'],
              ['test', '2', 'Test Playground'],
              ['logs', '3', 'Execution Logs'],
              ['deploy', '4', 'Deploy'],
            ].map(([key, num, label]) => (
              <button key={key} type="button" role="tab" aria-selected={tab === key} className={tab === key ? 'selected' : ''} onClick={() => setTab(key)}>
                <span className="studio-step-num">{num}</span>{label}
              </button>
            ))}
          </div>

          <div style={{ padding: 24, maxWidth: tab === 'deploy' ? 'none' : 780, width: '100%', boxSizing: 'border-box' }}>
            {tab === 'configure' && (
              <form onSubmit={saveConfig} style={{ display: 'grid', gap: 16 }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
                  <div className="wf-field"><span>Agent name</span><input className="wf-input" required maxLength="48" value={draft?.name || ''} onChange={e => setDraft(c => ({ ...c, name: e.target.value }))} /></div>
                  <div className="wf-field">
                    <span>Agent role</span>
                    <select className="wf-select" value={draft?.role || 'Customer support'} onChange={e => setDraft(c => ({ ...c, role: e.target.value }))}>
                      <option>Customer support</option><option>Sales</option><option>Human resources</option><option>Finance</option><option>Operations</option><option>Other</option>
                    </select>
                  </div>
                  <div className="wf-field">
                    <span>Model</span>
                    <select className="wf-select" value={draft?.model || 'gpt-4o-mini'} onChange={e => setDraft(c => ({ ...c, model: e.target.value }))}>
                      <option>gpt-4o-mini</option><option>gpt-4.1-mini</option><option>claude-3-5-sonnet</option><option>gemini-2.0-flash</option>
                    </select>
                  </div>
                </div>
                <div className="wf-field">
                  <span>Instructions</span>
                  <textarea className="wf-textarea" required rows="7" maxLength="4000" value={draft?.instructions || ''} onChange={e => setDraft(c => ({ ...c, instructions: e.target.value }))} />
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <small className="wf-hint">Define goal, tone, boundaries, and human escalation rules.</small>
                    <small className="wf-hint">{draft?.instructions?.length || 0}/4000</small>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <button className="btn btn-primary" type="submit"><Check size={15} /> Save configuration</button>
                  {testNotice && <span style={{ fontSize: 13, color: 'var(--color-success-text)' }}>{testNotice}</span>}
                </div>
              </form>
            )}

            {tab === 'test' && (
              <div style={{ display: 'grid', gap: 16 }}>
                <div className={`wf-notice ${isAuthenticated && selected?.id ? 'success' : 'warning'}`} style={{ marginBottom: 0 }}>
                  {isAuthenticated && selected?.id ? <CircleCheck size={16} /> : <CircleAlert size={16} />}
                  <span style={{ flex: 1 }}>
                    {isAuthenticated && selected?.id
                      ? <><strong>Live runtime connected.</strong> Runs <code>POST /agents/{selected.id}/chat</code> with your saved prompt, memory, RAG, and Neon AI Gateway.</>
                      : <><strong>Preview mode.</strong> Sign in to execute live LLM completions via Neon AI Gateway.</>}
                  </span>
                  {testMessages.length > 0 && (
                    <button type="button" className="btn btn-secondary btn-xs" onClick={resetChat}>Clear memory</button>
                  )}
                </div>
                <div style={{ minHeight: 220, maxHeight: 360, overflowY: 'auto', padding: 16, borderRadius: 14, background: 'var(--color-bg)', border: '1px solid var(--color-border)', display: 'grid', gap: 10, alignContent: 'start' }}>
                  {testMessages.length === 0 ? (
                    <EmptyState icon={MessageSquareText} title="Test Playground" description="Send a message below to test your saved instructions, model, memory, and RAG knowledge." />
                  ) : testMessages.map((m, i) => (
                    <div key={i} style={{ justifySelf: m.role === 'user' ? 'end' : 'start', maxWidth: '84%', padding: '10px 14px', borderRadius: 12, background: m.role === 'user' ? 'var(--color-primary)' : 'var(--color-card)', color: m.role === 'user' ? '#fff' : 'var(--color-heading)', border: m.role === 'agent' ? '1px solid var(--color-border)' : '0', fontSize: 13.5, whiteSpace: 'pre-wrap' }}>
                      {m.text}
                      {m.meta && (
                        <div style={{ marginTop: 6, fontSize: 11, opacity: 0.7 }}>
                          {m.meta.model} · {m.meta.duration_ms}ms · {m.meta.tokens} tokens · {m.meta.rag_chunks_used} RAG
                        </div>
                      )}
                    </div>
                  ))}
                  {testSending && <Skeleton height={38} width="55%" radius={12} />}
                </div>
                {testNotice && <span className="wf-hint" role="status">{testNotice}</span>}
                <form onSubmit={sendTest} style={{ display: 'flex', gap: 8 }}>
                  <input className="wf-input" value={testInput} onChange={e => setTestInput(e.target.value)} placeholder="Write a test message..." />
                  <button className="btn btn-primary" type="submit" disabled={testSending || !testInput.trim()}>{testSending ? 'Running...' : <>Send <ArrowRight size={15} /></>}</button>
                </form>
              </div>
            )}

            {tab === 'logs' && (
              <div style={{ display: 'grid', gap: 10 }}>
                {runsLoading ? (
                  <><Skeleton height={56} /><Skeleton height={56} /><Skeleton height={56} /></>
                ) : (isAuthenticated && selected?.id ? agentRuns : []).length > 0 ? (
                  agentRuns.map(run => (
                    <div key={run.run_id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '12px 14px', borderRadius: 12, background: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                        <ScrollText size={15} color="#635BFF" />
                        <div style={{ minWidth: 0 }}>
                          <strong style={{ display: 'block', fontSize: 13, color: 'var(--color-heading)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{run.input_text || run.trigger}</strong>
                          <small style={{ fontSize: 11.5, color: 'var(--color-body)' }}>{run.run_id} · {run.trigger} · {new Date(run.created_at).toLocaleString()}</small>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                        <code style={{ fontSize: 12, color: 'var(--color-body)' }}>{run.duration_ms}ms · {run.tokens} tok</code>
                        <StatusPill status={run.state} />
                      </div>
                    </div>
                  ))
                ) : (
                  <EmptyState
                    icon={ScrollText}
                    title={isAuthenticated ? 'No runs logged yet' : 'Live logs available when signed in'}
                    description={isAuthenticated ? 'Send a message in Test Playground to record your first execution trace.' : 'Sign in to view real Neon Postgres execution logs for this agent.'}
                  />
                )}
              </div>
            )}

            {tab === 'deploy' && (
              <div className="agent-deploy-layout">
                <section className="agent-deploy-settings wf-panel">
                  <div className="agent-deploy-heading"><div><span className="agent-deploy-icon"><Zap size={16} /></span><span><h3>Create deployment</h3><small>Review your settings and try a conversation before publishing.</small></span></div><StatusPill status={selected.deployed ? 'active' : 'draft'} label={selected.deployed ? 'Preview deployed' : 'Draft'} /></div>
                  <label className="wf-field"><span>Deployment name</span><input className="wf-input" value={deploymentName} onChange={e => setDeploymentName(e.target.value)} placeholder="Website customer support agent" /></label>
                  <div className="agent-deploy-field-grid"><label className="wf-field"><span>Personality</span><select className="wf-select" value={personality} onChange={e => setPersonality(e.target.value)}><option>Analytical</option><option>Friendly</option><option>Professional</option><option>Empathetic</option><option>Concise</option><option>Enthusiastic</option></select></label><label className="wf-field"><span>Language model</span><select className="wf-select" value={selected.model || 'gpt-4o-mini'} onChange={e => onUpdate(selected.name, { model: e.target.value })}><option>gpt-4o-mini</option><option>gpt-4.1-mini</option><option>claude-3-5-sonnet</option><option>gemini-2.0-flash</option></select></label></div>
                  <div className="wf-field"><span>Allowed domains</span><div className="agent-domain-box">{allowedDomains.map(domain => <span className="agent-domain-chip" key={domain}>{domain}<button type="button" aria-label={`Remove ${domain}`} onClick={() => setAllowedDomains(curr => curr.filter(item => item !== domain))}><X size={12} /></button></span>)}<input value={domainInput} onChange={e => setDomainInput(e.target.value)} onKeyDown={addDeploymentDomain} placeholder="Type a domain and press Enter" /></div><small className="wf-hint">Only approved websites can load this agent embed.</small></div>
                  <label className="agent-allow-all"><input type="checkbox" checked={allowAllDomains} onChange={e => setAllowAllDomains(e.target.checked)} /><span>Allow all domains <small>Use only when you do not need domain restrictions.</small></span><CircleHelp size={15} /></label>
                  <div className="agent-deploy-checklist"><strong>Ready to preview</strong><span><CircleCheck size={14} /> Agent instructions configured</span><span><CircleCheck size={14} /> Model selected: {selected.model || 'gpt-4o-mini'}</span><span>{allowAllDomains || allowedDomains.length ? <CircleCheck size={14} /> : <CircleAlert size={14} />} {allowAllDomains ? 'All domains allowed' : `${allowedDomains.length} allowed domain${allowedDomains.length === 1 ? '' : 's'}`}</span></div>
                  <div className="agent-deploy-actions"><button type="button" className="btn btn-primary" onClick={saveDeployment}><Zap size={15} /> {selected.deployed ? 'Save deployment settings' : 'Create deployment'}</button>{testNotice && <span role="status">{testNotice}</span>}</div>
                  {selected?.id && (
                    <div className="wf-field" style={{ marginTop: 6 }}>
                      <span>Public Embed API Endpoint</span>
                      <pre className="video-code-block" style={{ fontSize: 11 }}>{`POST ${API_BASE_URL}/public/agents/${selected.id}/chat
{ "message": "Hello!", "session_id": "visitor-1" }`}</pre>
                    </div>
                  )}
                </section>
                <section className="agent-deploy-preview"><div className="agent-preview-banner"><span /><strong>Live Preview</strong><small>Test your agent configuration</small></div><div className="agent-preview-window"><div className="agent-preview-header"><button type="button" aria-label="Back to agent studio" onClick={() => setTab('configure')}><ArrowLeft size={17} /></button><span className="agent-preview-avatar"><Bot size={17} /></span><span><strong>{deploymentName || selected.name}</strong><small>AI Agent · Preview</small></span><i className="agent-preview-online" /></div><div className="agent-preview-messages">{testMessages.length === 0 ? <div className="agent-preview-bubble agent"><span>👋</span> Hi there! How can I help you?</div> : testMessages.map((message, index) => <div key={`deploy-${index}`} className={`agent-preview-bubble ${message.role}`}>{message.text}</div>)}</div><form className="agent-preview-compose" onSubmit={sendDeploymentPreview}><input value={testInput} onChange={e => setTestInput(e.target.value)} placeholder="Type a message to test..." aria-label="Test deployment message" /><button type="submit" aria-label="Send test message" disabled={!testInput.trim()}><ArrowRight size={16} /></button></form><small className="agent-preview-disclaimer">Preview messages are simulated until a model provider is connected.</small></div><div className="agent-preview-security"><ShieldCheck size={15} /><span><strong>Domain protection</strong><small>{allowAllDomains ? 'Any website can use this preview.' : allowedDomains.length ? `Limited to ${allowedDomains.join(', ')}` : 'Add a domain or allow all domains.'}</small></span></div></section>
              </div>
            )}
          </div>
        </section>
      </div>
    )
  }

  const visibleAgents = agents.filter(a =>
    `${a.name} ${a.role} ${a.instructions || ''}`.toLowerCase().includes(search.toLowerCase()) &&
    (category === 'All Categories' || a.role === category) &&
    (statusFilter === 'All Status' || a.status === statusFilter)
  )

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <div className="db-toolbar">
        <div className="db-toolbar-group" style={{ flex: 1 }}>
          <label className="wf-search" style={{ minWidth: 220, flex: '0 1 320px' }}>
            <Search size={15} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search agents..." />
          </label>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setSearch(''); setTemplateCategory('All'); setMode('templates') }}>
            <BookOpen size={14} /> Marketplace
          </button>
        </div>

        <div className="db-toolbar-group">
          <select className="wf-select" style={{ width: 'auto', minHeight: 34, padding: '4px 10px', fontSize: 12.5 }} value={category} onChange={e => setCategory(e.target.value)}>
            <option>All Categories</option>
            {[...new Set(agents.map(a => a.role))].map(role => <option key={role}>{role}</option>)}
          </select>
          <select className="wf-select" style={{ width: 'auto', minHeight: 34, padding: '4px 10px', fontSize: 12.5 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option>All Status</option><option>Active</option><option>Paused</option>
          </select>
          <div className="wf-tabs">
            <button type="button" className={layout === 'grid' ? 'selected' : ''} onClick={() => setLayout('grid')} aria-label="Grid view"><LayoutDashboard size={14} /></button>
            <button type="button" className={layout === 'list' ? 'selected' : ''} onClick={() => setLayout('list')} aria-label="List view"><Menu size={14} /></button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className={`agent-card-grid ${layout}`}>
          {[1, 2, 3].map(n => (
            <div key={n} className="wf-panel db-panel-pad" style={{ display: 'grid', gap: 12 }}>
              <Skeleton height={40} width={40} radius={12} />
              <Skeleton height={18} width="65%" />
              <Skeleton height={14} width="100%" />
              <Skeleton height={14} width="82%" />
              <Skeleton height={30} width="100%" />
            </div>
          ))}
        </div>
      ) : (
        <div className={`agent-card-grid ${layout}`}>
          {visibleAgents.map(agent => (
            <AgentStatusCard
              key={agent.id || agent.name}
              agent={agent}
              onToggle={onToggle}
              onConfigure={a => openAgent(a, 'configure')}
              onChat={a => openAgent(a, 'test')}
            />
          ))}
        </div>
      )}

      {!loading && visibleAgents.length === 0 && (
        <div className="wf-panel">
          <EmptyState icon={Bot} title="No agents match these filters" description="Try another search term or create a new agent." action={<button type="button" className="btn btn-primary btn-sm" onClick={() => onCreate()}><Plus size={14} /> Create agent</button>} />
        </div>
      )}

      <section className="wf-panel db-panel-pad">
        <div className="wf-panel-head">
          <div>
            <h3>Start from a Marketplace Template</h3>
            <p>Launch faster with proven blueprints designed for business teams.</p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setSearch(''); setTemplateCategory('All'); setMode('templates') }}>
            Browse all <ArrowRight size={14} />
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
          {agentTemplates.slice(0, 3).map(tpl => {
            const Icon = tpl.icon
            return (
              <button key={tpl.name} type="button" className="tpl-item" onClick={() => onCreate(tpl)}>
                <span className={`db-kpi-icon tone-${tpl.color}`}><Icon size={17} /></span>
                <div style={{ flex: 1 }}>
                  <strong style={{ display: 'block', fontSize: 13.5, color: 'var(--color-heading)' }}>{tpl.name}</strong>
                  <small style={{ display: 'block', fontSize: 12, color: 'var(--color-body)', marginTop: 2 }}>{tpl.description}</small>
                </div>
                <Plus size={15} color="#635BFF" />
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
