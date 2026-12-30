import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowLeft, Check, CircleAlert, Code2, Copy, ExternalLink, KeyRound,
  MessageSquareText, Mic, MicOff, PhoneOff, Play, Plus, Search, Send,
  Settings2, Sparkles, Trash2, Video, VideoOff, Volume2, VolumeX, Clock3, Activity
} from 'lucide-react'
import {
  sampleVideoConversations,
  starterVideoAgents,
  videoAgentTemplates,
  videoReplicas,
} from '../../data/platformData'
import { useAuth } from '../../context/AuthContext'
import { integrationsApi, videoAgentsApi } from '../../lib/api'
import {
  EmptyState, Modal, NoticeBanner, StatusPill, WaveformIndicator
} from '../../components/ui/Primitives'

const STORAGE_KEY = 'workforce-ai-video-agents'
const CONV_STORAGE_KEY = 'workforce-ai-video-conversations'
function getReplica(replicaId) {
  return videoReplicas.find(r => r.id === replicaId) || videoReplicas[0]
}

function formatTimer(seconds) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

function buildSimulatedReply(agent, userText) {
  const q = userText.toLowerCase()
  if (q.includes('price') || q.includes('plan') || q.includes('cost')) {
    return `We offer three straightforward plans: Starter at $49/mo, Growth at $149/mo (our most popular with RAG and Visual Workflow Builder), and Business at $399/mo. All include a free trial!`
  }
  if (q.includes('integrat') || q.includes('slack') || q.includes('crm') || q.includes('hubspot')) {
    return `Yes — I can connect directly with Slack, HubSpot, Salesforce, Notion, Google Workspace, Zendesk, and Tavus webhooks. Would you like me to guide you through connecting one?`
  }
  if (q.includes('refund') || q.includes('cancel') || q.includes('support')) {
    return `Our standard refund window is 30 days. For account access or billing updates, I can collect your details and escalate directly to a human specialist.`
  }
  if (q.includes('demo') || q.includes('book') || q.includes('meeting') || q.includes('schedule')) {
    return `I’d be happy to set that up! I have availability tomorrow morning or Thursday afternoon — which slot works best for your team?`
  }
  return `Got it — regarding "${userText}", here’s how I’d handle that based on my ${agent.role.toLowerCase()} instructions. Let me know if you want to test another scenario or connect your Tavus API key for live WebRTC video!`
}

export function VideoAgentsView() {
  const { isAuthenticated, token } = useAuth()
  const [agents, setAgents] = useState(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      return saved ? JSON.parse(saved) : starterVideoAgents
    } catch {
      return starterVideoAgents
    }
  })

  const [conversations, setConversations] = useState(() => {
    try {
      const saved = window.localStorage.getItem(CONV_STORAGE_KEY)
      return saved ? JSON.parse(saved) : sampleVideoConversations
    } catch {
      return sampleVideoConversations
    }
  })

  const mapApiVideoAgent = v => ({
    id: v.id,
    name: v.name,
    role: v.role,
    replicaId: v.replica_id,
    personaId: v.persona_id || '',
    status: v.status,
    pipelineMode: v.pipeline_mode,
    llmModel: v.llm_model,
    greeting: v.greeting,
    systemPrompt: v.system_prompt,
    context: v.context,
    turnSensitivity: v.turn_sensitivity,
    callbackUrl: v.callback_url || '',
    calls: v.calls ?? 0,
    avgDuration: v.avg_duration || '—',
    updated: v.updated_at ? new Date(v.updated_at).toLocaleDateString() : 'Just now',
  })

  useEffect(() => {
    if (!isAuthenticated || !token) return
    let active = true
    videoAgentsApi.list(token)
      .then(rows => { if (active && Array.isArray(rows)) setAgents(rows.map(mapApiVideoAgent)) })
      .catch(err => { if (active) showToast(err.message || 'Could not load video agents from agent-api.', 'error') })
    videoAgentsApi.conversations(token)
      .then(rows => {
        if (active && Array.isArray(rows)) {
          setConversations(rows.map(c => ({
            id: c.conversation_id,
            agent: c.agent_name,
            replica: getReplica(c.replica_id).name,
            participant: c.participant,
            duration: c.duration,
            status: c.status,
            mode: c.mode,
            time: c.created_at ? new Date(c.created_at).toLocaleString() : 'Just now',
          })))
        }
      })
      .catch(err => { if (active) showToast(err.message || 'Could not load video conversations from agent-api.', 'error') })
    return () => { active = false }
  }, [isAuthenticated, token])

  useEffect(() => {
    if (!isAuthenticated || !token) {
      setTavusConnected(false)
      return
    }
    let active = true
    integrationsApi.list(token)
      .then(rows => {
        if (!active || !Array.isArray(rows)) return
        const tavus = rows.find(row => row.provider === 'Tavus')
        setTavusConnected(Boolean(tavus?.is_connected && tavus?.has_secret))
      })
      .catch(err => { if (active) showToast(err.message || 'Could not check the Tavus integration status.', 'error') })
    return () => { active = false }
  }, [isAuthenticated, token])

  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('All')
  const [mode, setMode] = useState('catalog') // 'catalog' | 'editor'
  const [editing, setEditing] = useState(null)
  const [notice, setNotice] = useState('')
  const [noticeTone, setNoticeTone] = useState('info')
  const [tavusConnected, setTavusConnected] = useState(false)

  // Modals
  const [embedAgent, setEmbedAgent] = useState(null)
  const [copiedKey, setCopiedKey] = useState('')

  // Live Call State
  const [activeCall, setActiveCall] = useState(null) // { agent, replica, liveUrl, conversationId, loading, error, isPreview }
  const [callSeconds, setCallSeconds] = useState(0)
  const [micOn, setMicOn] = useState(true)
  const [camOn, setCamOn] = useState(true)
  const [speakerOn, setSpeakerOn] = useState(true)
  const [speaking, setSpeaking] = useState(false)
  const [transcript, setTranscript] = useState([])
  const [chatInput, setChatInput] = useState('')

  useEffect(() => {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(agents)) } catch {}
  }, [agents])

  useEffect(() => {
    try { window.localStorage.setItem(CONV_STORAGE_KEY, JSON.stringify(conversations)) } catch {}
  }, [conversations])

  useEffect(() => {
    if (!activeCall) return
    setCallSeconds(0)
    const timer = setInterval(() => setCallSeconds(s => s + 1), 1000)
    return () => clearInterval(timer)
  }, [activeCall?.conversationId])

  const showToast = (msg, tone = 'success') => {
    setNotice(msg)
    setNoticeTone(tone)
  }

  const openCreate = template => {
    const tpl = template || videoAgentTemplates[0]
    setEditing({
      id: '',
      name: template ? tpl.name : '',
      role: tpl.role || 'Sales',
      replicaId: videoReplicas[0].id,
      customReplicaId: '',
      personaId: '',
      status: 'Active',
      pipelineMode: 'full',
      llmModel: 'tavus-gpt-4o',
      greeting: tpl.greeting || '',
      systemPrompt: tpl.systemPrompt || '',
      context: tpl.context || '',
      turnSensitivity: 'Balanced',
      callbackUrl: '',
    })
    setMode('editor')
  }

  const openEdit = agent => {
    setEditing({
      ...agent,
      customReplicaId: videoReplicas.some(r => r.id === agent.replicaId) ? '' : agent.replicaId,
    })
    setMode('editor')
  }

  const saveAgent = async e => {
    e.preventDefault()
    if (!editing?.name.trim() || !editing?.systemPrompt.trim()) return
    const finalReplicaId = editing.customReplicaId?.trim() || editing.replicaId || videoReplicas[0].id

    if (isAuthenticated && token) {
      try {
        const body = {
          name: editing.name.trim(),
          role: editing.role,
          replica_id: finalReplicaId,
          persona_id: editing.personaId?.trim() || null,
          status: editing.status || 'Active',
          pipeline_mode: editing.pipelineMode || 'full',
          llm_model: editing.llmModel || 'tavus-gpt-4o',
          greeting: editing.greeting || '',
          system_prompt: editing.systemPrompt.trim(),
          context: editing.context || '',
          turn_sensitivity: editing.turnSensitivity || 'Balanced',
          callback_url: editing.callbackUrl?.trim() || null,
        }
        const saved = typeof editing.id === 'number'
          ? await videoAgentsApi.update(editing.id, body, token)
          : await videoAgentsApi.create(body, token)
        const mapped = mapApiVideoAgent(saved)
        setAgents(curr => typeof editing.id === 'number' ? curr.map(a => a.id === editing.id ? mapped : a) : [mapped, ...curr])
        setMode('catalog')
        setEditing(null)
        showToast(`Video AI Agent "${mapped.name}" saved to agent-api.`)
      } catch (err) {
        showToast(err.message || 'Could not save video agent.', 'error')
      }
      return
    }

    const payload = {
      ...editing,
      id: editing.id || `vid-${Date.now()}`,
      name: editing.name.trim(),
      replicaId: finalReplicaId,
      calls: editing.calls ?? 0,
      avgDuration: editing.avgDuration || '—',
      updated: 'Just now',
    }
    delete payload.customReplicaId

    setAgents(curr => editing.id ? curr.map(a => a.id === editing.id ? payload : a) : [payload, ...curr])
    setMode('catalog')
    setEditing(null)
    showToast(`Video AI Agent "${payload.name}" saved locally.`)
  }

  const deleteAgent = async agent => {
    if (isAuthenticated && token && typeof agent.id === 'number') {
      try {
        await videoAgentsApi.remove(agent.id, token)
        setAgents(curr => curr.filter(a => a.id !== agent.id))
        showToast(`Removed "${agent.name}" from agent-api.`, 'info')
      } catch (err) {
        showToast(err.message || 'Could not delete video agent.', 'error')
      }
      return
    }
    setAgents(curr => curr.filter(a => a.id !== agent.id))
    showToast(`Removed "${agent.name}".`, 'info')
  }

  const toggleStatus = async agent => {
    const nextStatus = agent.status === 'Active' ? 'Draft' : 'Active'
    if (isAuthenticated && token && typeof agent.id === 'number') {
      try {
        const updated = await videoAgentsApi.update(agent.id, { status: nextStatus }, token)
        setAgents(curr => curr.map(a => a.id === agent.id ? mapApiVideoAgent(updated) : a))
      } catch (err) {
        showToast(err.message || 'Could not update video agent.', 'error')
      }
      return
    }
    setAgents(curr => curr.map(a =>
      a.id === agent.id ? { ...a, status: nextStatus, updated: 'Just now' } : a
    ))
  }

  const startCall = async (agent, forcePreview = false) => {
    const replica = getReplica(agent.replicaId)
    const startPreview = (error = '', conversationId = '') => {
      const convId = conversationId || `prev-${Date.now().toString(36)}`
      setTranscript([{ sender: 'agent', text: agent.greeting || `Hi! I’m ${replica.name}. How can I help you today?` }])
      setSpeaking(true)
      setTimeout(() => setSpeaking(false), 2400)
      setActiveCall({ agent, replica, liveUrl: '', conversationId: convId, loading: false, error, isPreview: true })
    }

    if (isAuthenticated && token && typeof agent.id === 'number' && !forcePreview) {
      setActiveCall({ agent, replica, liveUrl: '', conversationId: 'connecting', loading: true, error: '', isPreview: false })
      setTranscript([])
      try {
        const data = await videoAgentsApi.startConversation(agent.id, token)
        if (data.conversation_url) {
          setActiveCall({
            agent,
            replica,
            liveUrl: data.conversation_url,
            conversationId: data.conversation_id,
            loading: false,
            error: '',
            isPreview: false,
          })
        } else if (data.is_preview || data.mode === 'Preview') {
          startPreview(data.error || 'Tavus is not configured for this workspace; running interactive preview.', data.conversation_id)
        } else {
          throw new Error(data.error || 'agent-api did not return a conversation URL.')
        }
        return
      } catch (err) {
        setActiveCall({
          agent,
          replica,
          liveUrl: '',
          conversationId: '',
          loading: false,
          error: err.message || 'Could not start a live Tavus conversation.',
          isPreview: false,
        })
        return
      }
    }

    if (forcePreview || !isAuthenticated || typeof agent.id !== 'number') {
      startPreview()
      return
    }
    startPreview()
  }

  const endCall = async () => {
    if (!activeCall) return
    if (activeCall.error && !activeCall.isPreview) {
      setActiveCall(null)
      setTranscript([])
      setSpeaking(false)
      return
    }
    const dur = formatTimer(callSeconds)
    let endError = ''
    if (!activeCall.isPreview && isAuthenticated && token && activeCall.conversationId) {
      try {
        await videoAgentsApi.endConversation(activeCall.conversationId, dur, token)
      } catch (err) {
        endError = err.message || 'Could not save the completed conversation to agent-api.'
      }
    }
    const entry = {
      id: activeCall.conversationId,
      agent: activeCall.agent.name,
      replica: activeCall.replica.name,
      participant: 'You (Workspace Tester)',
      duration: dur,
      status: 'Completed',
      mode: activeCall.isPreview ? 'Preview' : 'Tavus CVI',
      time: 'Just now',
    }
    setConversations(curr => [entry, ...curr])
    setAgents(curr => curr.map(a =>
      a.id === activeCall.agent.id ? { ...a, calls: (a.calls || 0) + 1, updated: 'Just now' } : a
    ))
    setActiveCall(null)
    setTranscript([])
    setSpeaking(false)
    showToast(endError ? `Video session ended (${dur}), but its backend history update failed: ${endError}` : `Video session ended (${dur}) and logged to Conversation History.`, endError ? 'error' : 'success')
  }

  const sendPreviewMessage = e => {
    e.preventDefault()
    if (!chatInput.trim() || !activeCall) return
    const text = chatInput.trim()
    setChatInput('')
    setTranscript(curr => [...curr, { sender: 'user', text }])
    setSpeaking(true)
    setTimeout(() => {
      const reply = buildSimulatedReply(activeCall.agent, text)
      setTranscript(curr => [...curr, { sender: 'agent', text: reply }])
      setTimeout(() => setSpeaking(false), 2600)
    }, 550)
  }

  const copyText = (text, key) => {
    navigator.clipboard?.writeText(text).catch(() => {})
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(''), 1800)
  }

  const visibleAgents = agents.filter(a =>
    (roleFilter === 'All' || a.role === roleFilter) &&
    `${a.name} ${a.role} ${a.systemPrompt}`.toLowerCase().includes(search.toLowerCase())
  )
  const totalCalls = agents.reduce((sum, a) => sum + (Number(a.calls) || 0), 0)
  const activeCount = agents.filter(a => a.status === 'Active').length

  // ── Editor / Creator Mode ───────────────────────────────────
  if (mode === 'editor' && editing) {
    return (
      <div style={{ display: 'grid', gap: 18 }}>
        <div className="db-toolbar">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setMode('catalog'); setEditing(null) }}>
            <ArrowLeft size={15} /> Back to Video Agents
          </button>
          <div className="db-toolbar-group">
            {!editing.id && (
              <select
                className="wf-select"
                style={{ width: 'auto', minHeight: 34, fontSize: 12.5 }}
                defaultValue=""
                onChange={e => {
                  const tpl = videoAgentTemplates.find(t => t.name === e.target.value)
                  if (tpl) {
                    setEditing(curr => ({
                      ...curr,
                      name: tpl.name,
                      role: tpl.role,
                      greeting: tpl.greeting,
                      systemPrompt: tpl.systemPrompt,
                      context: tpl.context,
                    }))
                  }
                }}
              >
                <option value="" disabled>Load template preset...</option>
                {videoAgentTemplates.map(t => <option key={t.name} value={t.name}>{t.name}</option>)}
              </select>
            )}
          </div>
        </div>

        <form onSubmit={saveAgent} className="db-overview-top" style={{ alignItems: 'start' }}>
          <section className="wf-panel db-panel-pad" style={{ display: 'grid', gap: 18 }}>
            <div>
              <h2 style={{ fontSize: 20 }}>{editing.id ? 'Configure Video AI Agent' : 'Create Video AI Agent'}</h2>
              <p style={{ fontSize: 13.5, marginTop: 4 }}>Choose a Tavus digital face (replica), craft its persona instructions, and deploy a real-time conversational video agent.</p>
            </div>

            <div>
              <span style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--color-heading)', marginBottom: 10 }}>1. Select Digital Face (Replica)</span>
              <div className="replica-grid">
                {videoReplicas.map(r => {
                  const isSel = editing.replicaId === r.id && !editing.customReplicaId
                  return (
                    <button
                      key={r.id}
                      type="button"
                      className={`replica-card ${isSel ? 'selected' : ''}`}
                      onClick={() => setEditing(curr => ({ ...curr, replicaId: r.id, customReplicaId: '' }))}
                    >
                      <img src={r.avatar} alt={r.name} />
                      {isSel && <span className="replica-check"><Check size={12} /></span>}
                      <div className="replica-card-info">
                        <strong>{r.name}</strong>
                        <small>{r.style}</small>
                      </div>
                    </button>
                  )
                })}
              </div>
              <div className="wf-field" style={{ marginTop: 12 }}>
                <span>Or enter a custom Tavus Face / Replica ID (optional)</span>
                <input
                  className="wf-input"
                  value={editing.customReplicaId}
                  onChange={e => setEditing(curr => ({ ...curr, customReplicaId: e.target.value }))}
                  placeholder="e.g. r4b03c679d42"
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
              <div className="wf-field">
                <span>Agent Name</span>
                <input className="wf-input" required value={editing.name} onChange={e => setEditing(curr => ({ ...curr, name: e.target.value }))} placeholder="e.g. Clara · Sales Demo Host" />
              </div>
              <div className="wf-field">
                <span>Role / Team</span>
                <select className="wf-select" value={editing.role} onChange={e => setEditing(curr => ({ ...curr, role: e.target.value }))}>
                  <option>Sales</option>
                  <option>Customer Support</option>
                  <option>Human Resources</option>
                  <option>Onboarding</option>
                  <option>Education</option>
                  <option>Receptionist</option>
                </select>
              </div>
            </div>

            <div className="wf-field">
              <span>Opening Greeting (custom_greeting)</span>
              <input className="wf-input" value={editing.greeting} onChange={e => setEditing(curr => ({ ...curr, greeting: e.target.value }))} placeholder="What the video agent says first when the call starts..." />
            </div>

            <div className="wf-field">
              <span>Persona System Prompt (system_prompt)</span>
              <textarea className="wf-textarea" required rows="5" value={editing.systemPrompt} onChange={e => setEditing(curr => ({ ...curr, systemPrompt: e.target.value }))} placeholder="Define the agent’s personality, tone, objectives, and boundaries for spoken video conversations..." />
            </div>

            <div className="wf-field">
              <span>Conversational Context / Knowledge</span>
              <textarea className="wf-textarea" rows="3" value={editing.context} onChange={e => setEditing(curr => ({ ...curr, context: e.target.value }))} placeholder="Pricing tiers, FAQs, policies, or product facts the agent can reference during calls..." />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12 }}>
              <div className="wf-field">
                <span>Pipeline Mode</span>
                <select className="wf-select" value={editing.pipelineMode} onChange={e => setEditing(curr => ({ ...curr, pipelineMode: e.target.value }))}>
                  <option value="full">Full (Tavus LLM + Voice + Video)</option>
                  <option value="echo">Echo (Bring your own LLM/TTS)</option>
                </select>
              </div>
              <div className="wf-field">
                <span>LLM Model</span>
                <select className="wf-select" value={editing.llmModel} onChange={e => setEditing(curr => ({ ...curr, llmModel: e.target.value }))}>
                  <option value="tavus-gpt-4o">tavus-gpt-4o</option>
                  <option value="tavus-claude-sonnet">tavus-claude-sonnet</option>
                  <option value="tavus-gemini-2.0-flash">tavus-gemini-2.0-flash</option>
                </select>
              </div>
              <div className="wf-field">
                <span>Turn Sensitivity</span>
                <select className="wf-select" value={editing.turnSensitivity} onChange={e => setEditing(curr => ({ ...curr, turnSensitivity: e.target.value }))}>
                  <option>Responsive</option>
                  <option>Balanced</option>
                  <option>Patient</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
              <div className="wf-field">
                <span>Existing Tavus PAL / Persona ID (optional)</span>
                <input className="wf-input" value={editing.personaId || ''} onChange={e => setEditing(curr => ({ ...curr, personaId: e.target.value }))} placeholder="e.g. p22f53b7b4b9" />
              </div>
              <div className="wf-field">
                <span>Webhook Callback URL (optional)</span>
                <input className="wf-input" type="url" value={editing.callbackUrl || ''} onChange={e => setEditing(curr => ({ ...curr, callbackUrl: e.target.value }))} placeholder="https://yourapp.com/webhooks/tavus" />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, paddingTop: 8, borderTop: '1px solid var(--color-border-subtle)' }}>
              <button type="button" className="btn btn-secondary" onClick={() => { setMode('catalog'); setEditing(null) }}>Cancel</button>
              <button type="submit" className="btn btn-primary"><Check size={15} /> {editing.id ? 'Save Changes' : 'Create Video Agent'}</button>
            </div>
          </section>

          {/* Live Preview Sidebar */}
          <aside className="wf-panel" style={{ overflow: 'hidden', position: 'sticky', top: 82 }}>
            <div className="video-agent-poster" style={{ height: 240 }}>
              <img src={getReplica(editing.replicaId).avatar} alt="Selected replica preview" />
              <div className="video-poster-top">
                <span className="video-poster-badge"><span className="dot" /> Tavus CVI Preview</span>
                <span className="video-poster-badge">{editing.pipelineMode.toUpperCase()}</span>
              </div>
              <div className="video-poster-bottom">
                <h3>{editing.name || 'Untitled Video Agent'}</h3>
                <small>{getReplica(editing.replicaId).name} · {getReplica(editing.replicaId).accent}</small>
              </div>
            </div>
            <div style={{ padding: 18, display: 'grid', gap: 12 }}>
              <div style={{ fontSize: 12.5, color: 'var(--color-body)', background: 'var(--color-bg)', padding: 12, borderRadius: 12, border: '1px solid var(--color-border)' }}>
                <strong style={{ display: 'block', color: 'var(--color-heading)', fontSize: 11.5, marginBottom: 4 }}>Opening Greeting</strong>
                “{editing.greeting || 'Add a custom greeting for when callers join...'}”
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                <span style={{ color: 'var(--color-muted)' }}>Face / Replica ID</span>
                <code style={{ fontSize: 11.5, color: 'var(--color-primary)' }}>{editing.customReplicaId || editing.replicaId}</code>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                <span style={{ color: 'var(--color-muted)' }}>Model</span>
                <code>{editing.llmModel}</code>
              </div>
              <div className="wf-notice info" style={{ marginBottom: 0, fontSize: 12 }}>
                <Sparkles size={15} />
                <span>Ready to launch via WebRTC or embed in any website iframe.</span>
              </div>
            </div>
          </aside>
        </form>
      </div>
    )
  }

  // ── Catalog View ────────────────────────────────────────────
  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <section className="db-dark-banner">
        <div>
          <span className="eyebrow dark"><Video size={13} /> Powered by Tavus CVI</span>
          <h2>Create lifelike Video AI Agents</h2>
          <p>Build face-to-face conversational AI agents with realistic replicas, real-time WebRTC video calls, custom personas, and one-click website embeds.</p>
          <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-white" onClick={() => openCreate()}>
              <Plus size={16} /> Create Video Agent
            </button>
            <button
              type="button"
              className="btn btn-dark-outline"
              onClick={() => { window.location.hash = '#/dashboard/integrations' }}
            >
              <KeyRound size={15} /> {tavusConnected ? 'Manage Tavus Integration' : 'Connect Tavus Integration'}
            </button>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {videoReplicas.slice(0, 3).map(r => (
            <img
              key={r.id}
              src={r.avatar}
              alt={r.name}
              style={{
                width: 68,
                height: 88,
                objectFit: 'cover',
                objectPosition: 'center 20%',
                borderRadius: 14,
                border: '2px solid rgba(255,255,255,0.22)',
                boxShadow: '0 10px 24px rgba(0,0,0,0.35)',
              }}
            />
          ))}
        </div>
      </section>

      <NoticeBanner tone={noticeTone} message={notice} onDismiss={() => setNotice('')} />

      <div className="db-kpi-grid four">
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Video Agents</span><span className="db-kpi-icon tone-purple"><Video size={16} /></span></div><div className="db-kpi-value">{agents.length}</div><div className="db-kpi-delta">{activeCount} active live</div></article>
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Video Sessions</span><span className="db-kpi-icon tone-blue"><Activity size={16} /></span></div><div className="db-kpi-value">{totalCalls}</div><div className="db-kpi-delta"><span className="pos">↗ 24%</span> this week</div></article>
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Avg Response Latency</span><span className="db-kpi-icon tone-green"><Sparkles size={16} /></span></div><div className="db-kpi-value">620ms</div><div className="db-kpi-delta">Real-time CVI</div></article>
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Connection Mode</span><span className="db-kpi-icon tone-cyan"><KeyRound size={16} /></span></div><div className="db-kpi-value" style={{ fontSize: 20 }}>{tavusConnected ? 'Live API' : 'Preview'}</div><div className="db-kpi-delta">{tavusConnected ? 'Server-side Tavus connection' : 'Connect Tavus for live calls'}</div></article>
      </div>

      <div className="db-toolbar">
        <label className="wf-search" style={{ minWidth: 220, flex: '0 1 320px' }}>
          <Search size={15} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search video agents..." />
        </label>
        <div className="wf-filter-pills">
          {['All', 'Sales', 'Customer Support', 'Human Resources', 'Onboarding'].map(r => (
            <button key={r} type="button" className={roleFilter === r ? 'selected' : ''} onClick={() => setRoleFilter(r)}>{r}</button>
          ))}
        </div>
      </div>

      <div className="video-agent-grid">
        {visibleAgents.map(agent => {
          const replica = getReplica(agent.replicaId)
          return (
            <motion.article
              key={agent.id}
              className="video-agent-card"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28 }}
            >
              <div className="video-agent-poster">
                <img src={replica.avatar} alt={agent.name} />
                <div className="video-poster-top">
                  <span className="video-poster-badge">
                    <span className="dot" style={{ background: agent.status === 'Active' ? '#22C55E' : '#F59E0B', boxShadow: agent.status === 'Active' ? '0 0 8px #22C55E' : 'none' }} />
                    {agent.status}
                  </span>
                  <span className="video-poster-badge">{replica.name}</span>
                </div>
                <button type="button" className="video-poster-play" onClick={() => startCall(agent)} aria-label={`Start video call with ${agent.name}`}>
                  <Play size={22} fill="currentColor" style={{ marginLeft: 2 }} />
                </button>
                <div className="video-poster-bottom">
                  <h3>{agent.name}</h3>
                  <small>{agent.role} · {agent.llmModel}</small>
                </div>
              </div>

              <div className="video-agent-body">
                <p>{agent.systemPrompt}</p>
                <div className="video-agent-stats">
                  <span>{agent.calls} sessions · Avg {agent.avgDuration}</span>
                  <span>{agent.updated}</span>
                </div>
              </div>

              <div className="video-agent-footer">
                <div style={{ display: 'flex', gap: 6 }}>
                  <button type="button" className="btn btn-primary btn-xs" onClick={() => startCall(agent)}>
                    <Video size={13} /> Launch Call
                  </button>
                  {isAuthenticated && typeof agent.id === 'number' && (
                    <button type="button" className="btn btn-secondary btn-xs" onClick={() => startCall(agent, true)}>
                      Preview
                    </button>
                  )}
                  <button type="button" className="btn btn-secondary btn-xs" onClick={() => openEdit(agent)}>
                    <Settings2 size={13} /> Edit
                  </button>
                </div>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button type="button" className="icon-btn sm" title="Embed & Tavus API" aria-label="Embed and API" onClick={() => setEmbedAgent(agent)}>
                    <Code2 size={14} />
                  </button>
                  <button type="button" className="icon-btn sm" title="Toggle status" aria-label="Toggle status" onClick={() => toggleStatus(agent)}>
                    <Clock3 size={14} />
                  </button>
                  <button type="button" className="icon-btn sm" title="Delete agent" aria-label="Delete agent" onClick={() => deleteAgent(agent)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </motion.article>
          )
        })}
      </div>

      {visibleAgents.length === 0 && (
        <div className="wf-panel">
          <EmptyState
            icon={Video}
            title="No video agents match"
            description="Create a new Tavus video AI agent or clear your search filter."
            action={<button type="button" className="btn btn-primary btn-sm" onClick={() => openCreate()}><Plus size={14} /> Create Video Agent</button>}
          />
        </div>
      )}

      {/* Quick Starter Templates */}
      <section className="wf-panel db-panel-pad">
        <div className="wf-panel-head">
          <div>
            <h3>Video Agent Templates</h3>
            <p>Start with a pre-tuned conversational video persona.</p>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 12 }}>
          {videoAgentTemplates.map(tpl => (
            <button key={tpl.name} type="button" className="tpl-item" onClick={() => openCreate(tpl)}>
              <span className="db-kpi-icon tone-primary"><Video size={17} /></span>
              <div style={{ flex: 1 }}>
                <strong style={{ display: 'block', fontSize: 13.5, color: 'var(--color-heading)' }}>{tpl.name}</strong>
                <small style={{ display: 'block', fontSize: 12, color: 'var(--color-body)', marginTop: 2 }}>{tpl.role} persona preset</small>
              </div>
              <Plus size={15} color="#635BFF" />
            </button>
          ))}
        </div>
      </section>

      {/* Conversation History */}
      <section className="wf-panel" style={{ overflow: 'hidden' }}>
        <div className="wf-panel-head" style={{ padding: '18px 20px', marginBottom: 0, borderBottom: '1px solid var(--color-border-subtle)' }}>
          <div>
            <h3>Recent Video Conversations</h3>
            <p>History of live Tavus CVI rooms and interactive preview calls.</p>
          </div>
        </div>
        <div className="wf-table-wrap">
          <table className="wf-table">
            <thead>
              <tr><th>Session ID</th><th>Video Agent</th><th>Participant</th><th>Mode</th><th>Duration</th><th>Status</th><th>Time</th></tr>
            </thead>
            <tbody>
              {conversations.slice(0, 10).map(c => (
                <tr key={c.id}>
                  <td><code style={{ fontSize: 12 }}>{c.id}</code></td>
                  <td><strong style={{ color: 'var(--color-heading)' }}>{c.agent}</strong></td>
                  <td>{c.participant}</td>
                  <td><span className="chip">{c.mode}</span></td>
                  <td>{c.duration}</td>
                  <td><StatusPill status={c.status} /></td>
                  <td style={{ color: 'var(--color-muted)' }}>{c.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Live Video Call Modal */}
      <Modal
        open={Boolean(activeCall)}
        onClose={endCall}
        title={activeCall ? activeCall.agent.name : ''}
        subtitle={activeCall ? (activeCall.isPreview ? 'Interactive Preview Mode · Speak or type to test persona' : activeCall.error ? 'Live conversation unavailable' : `Live Tavus CVI WebRTC Room · ${activeCall.conversationId}`) : ''}
        icon={Video}
        width={940}
      >
        {activeCall && (
          <div style={{ display: 'grid', gap: 14 }}>
            {activeCall.error && (
              <div className="wf-notice warning" style={{ marginBottom: 0 }}>
                <CircleAlert size={16} />
                <span>{activeCall.error}</span>
              </div>
            )}

            <div className="video-call-layout">
              <div className="video-stage-screen">
                {activeCall.loading ? (
                  <div style={{ textAlign: 'center', color: '#E2E8F0', padding: 24, display: 'grid', gap: 12, justifyItems: 'center' }}>
                    <WaveformIndicator color="#818CF8" />
                    <strong>Connecting to Tavus CVI WebRTC room...</strong>
                    <small style={{ color: '#94A3B8' }}>Request sent to agent-api for secure Tavus provisioning</small>
                  </div>
                ) : activeCall.liveUrl ? (
                  <>
                    <iframe
                      className="video-stage-iframe"
                      src={activeCall.liveUrl}
                      title={activeCall.agent.name}
                      allow="camera; microphone; fullscreen; display-capture; autoplay"
                    />
                    <div className="video-stage-overlay-top">
                      <span className="video-poster-badge"><span className="dot" /> LIVE · {formatTimer(callSeconds)}</span>
                      <a className="video-poster-badge" href={activeCall.liveUrl} target="_blank" rel="noreferrer">
                        Open room <ExternalLink size={12} />
                      </a>
                    </div>
                  </>
                ) : activeCall.error && !activeCall.isPreview ? (
                  <div style={{ textAlign: 'center', color: '#E2E8F0', padding: 24, display: 'grid', gap: 12, justifyItems: 'center' }}>
                    <CircleAlert size={28} color="#FBBF24" />
                    <strong>Live video room could not be started</strong>
                    <button type="button" className="btn btn-white btn-sm" onClick={() => { setActiveCall(null); window.location.hash = '#/dashboard/integrations' }}>
                      Check Tavus Integration
                    </button>
                  </div>
                ) : (
                  <>
                    <img
                      src={activeCall.replica.avatar}
                      alt={activeCall.replica.name}
                      className={`video-stage-avatar ${speaking ? 'speaking' : ''}`}
                    />
                    <div className={`video-stage-speaking-ring ${speaking ? 'active' : ''}`} />
                    <div className="video-stage-overlay-top">
                      <span className="video-poster-badge">
                        <span className="dot" />
                        {speaking ? 'Speaking' : 'Listening'} · {formatTimer(callSeconds)}
                      </span>
                      <span className="video-poster-badge">
                        <WaveformIndicator active={speaking} color="#A5B4FC" />
                        {activeCall.replica.name}
                      </span>
                    </div>
                    <div className="video-stage-pip">
                      {camOn ? <Video size={18} color="#818CF8" /> : <VideoOff size={18} color="#94A3B8" />}
                      <span>{camOn ? 'Your camera' : 'Camera off'}</span>
                    </div>
                    <div className="video-stage-controls">
                      <button type="button" className={`video-ctrl-btn ${!micOn ? 'off' : ''}`} onClick={() => setMicOn(v => !v)} aria-label="Toggle microphone">
                        {micOn ? <Mic size={16} /> : <MicOff size={16} />}
                      </button>
                      <button type="button" className={`video-ctrl-btn ${!camOn ? 'off' : ''}`} onClick={() => setCamOn(v => !v)} aria-label="Toggle camera">
                        {camOn ? <Video size={16} /> : <VideoOff size={16} />}
                      </button>
                      <button type="button" className={`video-ctrl-btn ${!speakerOn ? 'off' : ''}`} onClick={() => setSpeakerOn(v => !v)} aria-label="Toggle audio">
                        {speakerOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
                      </button>
                      <button type="button" className="video-ctrl-btn end" onClick={endCall}>
                        <PhoneOff size={15} /> End Call
                      </button>
                    </div>
                  </>
                )}
              </div>

              <div className="video-transcript-panel">
                <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--color-border)', background: 'var(--color-card)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <strong style={{ fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <MessageSquareText size={14} color="#635BFF" /> Live Transcript
                  </strong>
                  <span className="chip" style={{ fontSize: 10.5 }}>{activeCall.isPreview ? 'Simulated' : activeCall.error ? 'Unavailable' : 'WebRTC'}</span>
                </div>

                <div className="video-transcript-list">
                  {activeCall.liveUrl ? (
                    <div style={{ textAlign: 'center', color: 'var(--color-body)', fontSize: 12.5, padding: 18 }}>
                      Your live Tavus CVI video conversation is active in the WebRTC room on the left. Click <strong>End Call</strong> below when finished.
                    </div>
                  ) : transcript.map((m, i) => (
                    <div
                      key={i}
                      style={{
                        justifySelf: m.sender === 'user' ? 'end' : 'start',
                        maxWidth: '88%',
                        padding: '9px 12px',
                        borderRadius: 12,
                        fontSize: 12.5,
                        lineHeight: 1.5,
                        background: m.sender === 'user' ? 'var(--color-primary)' : 'var(--color-card)',
                        color: m.sender === 'user' ? '#fff' : 'var(--color-heading)',
                        border: m.sender === 'agent' ? '1px solid var(--color-border)' : '0',
                      }}
                    >
                      {m.text}
                    </div>
                  ))}
                </div>

                {activeCall.isPreview ? (
                  <form onSubmit={sendPreviewMessage} style={{ padding: 10, borderTop: '1px solid var(--color-border)', background: 'var(--color-card)', display: 'flex', gap: 6 }}>
                    <input
                      className="wf-input"
                      style={{ minHeight: 36, fontSize: 12.5 }}
                      value={chatInput}
                      onChange={e => setChatInput(e.target.value)}
                      placeholder="Ask about pricing, demos, or support..."
                    />
                    <button type="submit" className="btn btn-primary btn-sm" disabled={!chatInput.trim()}>
                      <Send size={14} />
                    </button>
                  </form>
                ) : (
                  <div style={{ padding: 12, borderTop: '1px solid var(--color-border)', background: 'var(--color-card)' }}>
                    <button type="button" className="btn btn-danger btn-sm" style={{ width: '100%' }} onClick={endCall}>
                      {activeCall.error ? <CircleAlert size={14} /> : <PhoneOff size={14} />}
                      {activeCall.error ? 'Close' : 'End Conversation'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Embed & Tavus API Modal */}
      <Modal
        open={Boolean(embedAgent)}
        onClose={() => setEmbedAgent(null)}
        title="Backend API & Embed"
        subtitle={embedAgent ? `Integrate "${embedAgent.name}" into your app or website` : ''}
        icon={Code2}
        width={620}
      >
        {embedAgent && (() => {
          const convCurl = `curl --request POST \\
  --url YOUR_AGENT_API_BASE_URL/video-agents/${embedAgent.id}/conversations \\
  --header 'Content-Type: application/json' \\
  --header 'Authorization: Bearer YOUR_WORKFORCE_ACCESS_TOKEN'`

          const iframeSnippet = `<iframe
  src="https://tavus.daily.co/YOUR_CONVERSATION_ID"
  allow="camera; microphone; fullscreen; display-capture"
  style="width:100%;height:620px;border:0;border-radius:16px;"
></iframe>`

          return (
            <div style={{ display: 'grid', gap: 16 }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <strong style={{ fontSize: 13 }}>1. Start Live CVI Conversation through agent-api</strong>
                  <button type="button" className="btn btn-secondary btn-xs" onClick={() => copyText(convCurl, 'conv')}>
                    <Copy size={12} /> {copiedKey === 'conv' ? 'Copied!' : 'Copy'}
                  </button>
                </div>
                <pre className="video-code-block">{convCurl}</pre>
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <strong style={{ fontSize: 13 }}>2. Embed WebRTC Video Room</strong>
                  <button type="button" className="btn btn-secondary btn-xs" onClick={() => copyText(iframeSnippet, 'iframe')}>
                    <Copy size={12} /> {copiedKey === 'iframe' ? 'Copied!' : 'Copy'}
                  </button>
                </div>
                <pre className="video-code-block">{iframeSnippet}</pre>
              </div>
            </div>
          )
        })()}
      </Modal>

      <div className="wf-proto-note">
        <CircleAlert size={15} />
        <span><strong>Tavus CVI Studio.</strong> {tavusConnected ? 'Live calls are provisioned through agent-api; the Tavus credential stays server-side.' : isAuthenticated ? 'Connect Tavus from Integrations to enable live calls. Preview mode remains available.' : 'Calls run in a local interactive preview. Sign in and connect Tavus from Integrations to enable live calls.'}</span>
      </div>
    </div>
  )
}
