import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Activity, ArrowRight, BarChart3, Bell, Bot, BriefcaseBusiness,
  ChevronDown, CircleAlert, CircleCheck, Clock3, Database, LayoutDashboard,
  ListTodo, LogOut, Menu, MoreHorizontal, Plug, Plus, Search, Settings,
  ShieldCheck, UsersRound, Video, Workflow, X
} from 'lucide-react'
import { starterAgents } from '../../data/platformData'
import { useAuth } from '../../context/AuthContext'
import { agentsApi } from '../../lib/api'
import { BrandMark, Modal, NoticeBanner } from '../../components/ui/Primitives'
import { OverviewView } from './OverviewView'
import { AgentCreationPage, AgentsStudioView } from './AgentStudioView'
import { WorkflowsView } from './WorkflowsView'
import { VideoAgentsView } from './VideoAgentsView'
import { KnowledgeBaseView } from './KnowledgeBaseView'
import { IntegrationsView } from './IntegrationsView'
import { ExecutionsView } from './ExecutionsView'
import { TeamView } from './TeamView'
import { BillingView } from './BillingView'
import { SettingsView } from './SettingsView'
import { AnalyticsView, TasksView } from './TasksAnalyticsViews'

const VIEW_META = {
  overview: { label: 'Overview', title: 'Good morning, Jordan', desc: 'Here is what is happening across your AI workforce today.' },
  agents: { label: 'AI Agent Studio', title: 'AI Agent Studio', desc: 'Build, configure, test, and deploy specialized AI agents.' },
  'video-agents': { label: 'Video AI Agents', title: 'Video AI Agents', desc: 'Create lifelike Conversational Video Interface (CVI) agents powered by Tavus.' },
  workflows: { label: 'Workflow Builder', title: 'Visual Workflow Builder', desc: 'Orchestrate multi-step automations across agents and tools.' },
  tasks: { label: 'Task Management', title: 'Task Management', desc: 'Track AI-assigned tasks, human approvals, and completion status.' },
  knowledge: { label: 'Knowledge Base (RAG)', title: 'Knowledge Base', desc: 'Manage the verified documents and sources powering your agents.' },
  integrations: { label: 'Integrations', title: 'Integrations', desc: 'Connect the business tools your agents and workflows rely on.' },
  executions: { label: 'Executions & Monitoring', title: 'Executions & Monitoring', desc: 'Inspect live runs, diagnose errors, and trace agent performance.' },
  analytics: { label: 'Analytics & Reports', title: 'Analytics & Reports', desc: 'Measure automation ROI, efficiency, and department impact.' },
  team: { label: 'Team Management', title: 'Team Management', desc: 'Invite teammates and manage role-based workspace access.' },
  billing: { label: 'Billing & Subscription', title: 'Billing & Subscription', desc: 'Review your plan, usage limits, invoices, and payment method.' },
  settings: { label: 'Settings', title: 'Settings', desc: 'Configure workspace identity, preferences, security, and API access.' },
}

export function DashboardShell({ initialView = 'overview' }) {
  const { user, organization, token, isAuthenticated, logout } = useAuth()
  const displayName = user?.full_name || 'Jordan Davis'
  const displayEmail = user?.email || 'jordan@northstar.example'
  const displayRole = user?.role || 'Workspace admin'
  const displayInitials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map(p => p[0]?.toUpperCase() || '')
    .join('') || 'JD'
  const orgName = organization?.name || 'Northstar Studio'
  const orgPlan = organization?.plan ? `${organization.plan} plan` : 'Growth plan'
  const orgLetter = (orgName[0] || 'N').toUpperCase()

  const [agents, setAgents] = useState(() => {
    try {
      const saved = window.localStorage.getItem('workforce-ai-agents')
      if (!saved) return starterAgents
      const savedAgents = JSON.parse(saved)
      const savedByName = new Map(savedAgents.map(a => [a.originalName || a.name, a]))
      const starterNames = new Set(starterAgents.map(a => a.name))
      return [
        ...starterAgents.map(a => ({ ...a, ...savedByName.get(a.name), icon: a.icon })),
        ...savedAgents.filter(a => !starterNames.has(a.originalName || a.name)).map(a => ({ ...a, icon: Bot, color: a.color || 'violet' })),
      ]
    } catch {
      return starterAgents
    }
  })

  const [activeView, setActiveView] = useState(VIEW_META[initialView] ? initialView : 'overview')
  const [showCreate, setShowCreate] = useState(false)
  const [agentPrefill, setAgentPrefill] = useState({ name: '', role: 'Customer support', instructions: '' })
  const [notice, setNotice] = useState('')
  const [noticeTone, setNoticeTone] = useState('success')
  const [agentsLoading, setAgentsLoading] = useState(false)
  const [agentSaving, setAgentSaving] = useState(false)
  const [workflowOpenKey, setWorkflowOpenKey] = useState(0)
  const [openMenu, setOpenMenu] = useState('')
  const [showProfileCard, setShowProfileCard] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [cmdOpen, setCmdOpen] = useState(false)
  const [cmdQuery, setCmdQuery] = useState('')

  const mapApiAgent = a => ({
    ...a,
    rolePrompt: a.role_prompt || '',
    creationMethod: a.creation_method || 'form',
    icon: Bot,
    color: a.color || 'violet',
    runs: String(a.runs ?? 0),
    updated: a.updated_at ? new Date(a.updated_at).toLocaleDateString() : 'Just now',
  })

  useEffect(() => {
    if (VIEW_META[initialView]) setActiveView(initialView)
  }, [initialView])

  useEffect(() => {
    if (!isAuthenticated || !token) return
    let active = true
    setAgentsLoading(true)
    agentsApi.list({}, token)
      .then(rows => {
        if (!active || !Array.isArray(rows)) return
        setAgents(rows.map(mapApiAgent))
      })
      .catch(err => {
        if (!active) return
        setNoticeTone('error')
        setNotice(err.message || 'Could not load agents from agent-api.')
      })
      .finally(() => {
        if (active) setAgentsLoading(false)
      })
    return () => { active = false }
  }, [isAuthenticated, token])

  useEffect(() => {
    if (!isAuthenticated) {
      window.localStorage.setItem('workforce-ai-agents', JSON.stringify(agents.map(({ icon, ...a }) => a)))
    }
  }, [agents, isAuthenticated])

  useEffect(() => {
    const onKey = e => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCmdOpen(v => !v)
      }
      if (e.key === 'Escape') {
        setCmdOpen(false)
        setOpenMenu('')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const navigate = view => {
    setActiveView(view)
    setShowCreate(false)
    setNotice('')
    setOpenMenu('')
    setMobileOpen(false)
    const nextHash = view === 'overview' ? '#/dashboard' : `#/dashboard/${view}`
    if (window.location.hash !== nextHash) window.history.replaceState(null, '', nextHash)
  }

  const createAgent = async config => {
    const name = config.name.trim()
    if (!name) return

    if (isAuthenticated && token) {
      setAgentSaving(true)
      try {
        const created = await agentsApi.create({
          name,
          description: config.description?.trim() || null,
          role: config.role || 'Customer support',
          creation_method: config.creationMethod === 'flow' ? 'flow' : 'form',
          provider: config.provider || 'OpenAI',
          model: config.model || 'gpt-4o-mini',
          role_prompt: config.rolePrompt?.trim() || null,
          instructions: (config.instructions || config.description || '').trim(),
          examples: config.examples?.trim() || null,
          tools: Array.isArray(config.tools) ? config.tools : [],
          features: config.features || {},
          workflow: Array.isArray(config.workflow) ? config.workflow : [],
          color: config.color || 'violet',
          status: 'Active',
        }, token)
        setAgents(curr => [mapApiAgent(created), ...curr])
        setShowCreate(false)
        setNoticeTone('success')
        setNotice(`${created.name} created and saved to Neon Postgres via agent-api.`)
      } catch (err) {
        setNoticeTone('error')
        setNotice(err.message || 'Failed to create agent.')
      } finally {
        setAgentSaving(false)
      }
      return
    }

    setAgents(curr => [...curr, {
      ...config,
      name,
      role: config.role,
      instructions: (config.instructions || '').trim(),
      icon: Bot,
      color: 'violet',
      status: 'Active',
      state: 'running',
      deployed: false,
      runs: '0',
      updated: 'Just now',
    }])
    setShowCreate(false)
    setNoticeTone('success')
    setNotice(`${name} saved in demo mode. Sign in to persist agents to agent-api.`)
  }

  const toggleAgent = async name => {
    const target = agents.find(a => a.name === name)
    if (isAuthenticated && token && target?.id) {
      try {
        const updated = await agentsApi.toggle(target.id, token)
        setAgents(curr => curr.map(a => a.id === target.id ? mapApiAgent(updated) : a))
      } catch (err) {
        setNoticeTone('error')
        setNotice(err.message || 'Could not update agent status.')
      }
      return
    }
    setAgents(curr => curr.map(a =>
      a.name === name ? { ...a, status: a.status === 'Active' ? 'Paused' : 'Active', state: a.status === 'Active' ? 'waiting' : 'running', updated: 'Just now' } : a
    ))
  }

  const updateAgent = async (name, changes) => {
    const target = agents.find(a => a.name === name)
    if (isAuthenticated && token && target?.id) {
      try {
        let updated
        if (changes.deployed && changes.deployment && Object.keys(changes).every(k => k === 'deployed' || k === 'deployment')) {
          updated = await agentsApi.saveDeployment(target.id, changes.deployment, token)
        } else {
          const payload = { ...changes }
          if ('rolePrompt' in payload) {
            payload.role_prompt = payload.rolePrompt
            delete payload.rolePrompt
          }
          updated = await agentsApi.update(target.id, payload, token)
        }
        setAgents(curr => curr.map(a => a.id === target.id ? mapApiAgent(updated) : a))
        setNoticeTone('success')
        setNotice(`${updated.name} updated in agent-api.`)
      } catch (err) {
        setNoticeTone('error')
        setNotice(err.message || 'Could not save agent changes.')
      }
      return
    }
    setAgents(curr => curr.map(a =>
      a.name === name ? { ...a, ...changes, originalName: changes.name && changes.name !== a.name ? (a.originalName || a.name) : a.originalName, updated: 'Just now' } : a
    ))
  }

  const deleteAgent = async agent => {
    if (isAuthenticated && token && agent?.id) {
      try {
        await agentsApi.remove(agent.id, token)
        setAgents(curr => curr.filter(a => a.id !== agent.id))
        setNoticeTone('info')
        setNotice(`${agent.name} deleted from agent-api.`)
      } catch (err) {
        setNoticeTone('error')
        setNotice(err.message || 'Could not delete agent.')
      }
      return
    }
    setAgents(curr => curr.filter(a => a.name !== agent.name))
    setNoticeTone('info')
    setNotice(`${agent.name} removed from demo workspace.`)
  }

  const openCreateAgent = template => {
    setAgentPrefill({
      name: template?.name || '',
      role: template?.role || 'Customer support',
      instructions: template?.instructions || '',
    })
    setActiveView('agents')
    setShowCreate(true)
    setNotice('')
    setOpenMenu('')
    setMobileOpen(false)
  }

  const navCore = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'agents', label: 'AI Agent Studio', icon: Bot, count: agents.length },
    { id: 'video-agents', label: 'Video AI Agents', icon: Video },
    { id: 'workflows', label: 'Workflow Builder', icon: Workflow },
    { id: 'tasks', label: 'Task Management', icon: ListTodo },
    { id: 'knowledge', label: 'Knowledge Base', icon: Database },
    { id: 'integrations', label: 'Integrations', icon: Plug },
  ]
  const navOps = [
    { id: 'executions', label: 'Executions & Monitoring', icon: Activity },
    { id: 'analytics', label: 'Analytics & Reports', icon: BarChart3 },
    { id: 'team', label: 'Team Management', icon: UsersRound },
    { id: 'billing', label: 'Billing & Subscription', icon: BriefcaseBusiness },
    { id: 'settings', label: 'Settings', icon: Settings },
  ]

  const baseMeta = VIEW_META[activeView] || VIEW_META.overview
  const meta = activeView === 'overview'
    ? { ...baseMeta, title: `Good morning, ${displayName.split(' ')[0]}` }
    : baseMeta
  const cmdItems = [...navCore, ...navOps].filter(item => item.label.toLowerCase().includes(cmdQuery.toLowerCase()))

  const handleLogout = async () => {
    setOpenMenu('')
    await logout()
    window.location.hash = '/sign-in'
  }

  return (
    <div className="db-shell">
      {mobileOpen && <div className="db-sidebar-backdrop" onClick={() => setMobileOpen(false)} />}

      <aside className={`db-sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="db-sidebar-brand">
          <BrandMark size="sm" showSubtitle={false} href="#/" />
        </div>

        <button type="button" className="db-workspace-btn" onClick={() => navigate('settings')}>
          <span className="db-ws-avatar">{orgLetter}</span>
          <span>
            <strong>{orgName}</strong>
            <small>{orgPlan}{isAuthenticated ? ' · Live' : ' · Demo'}</small>
          </span>
          <ChevronDown size={15} color="#94A3B8" />
        </button>

        <span className="db-nav-group-label">Workspace</span>
        <nav className="db-nav" aria-label="Workspace navigation">
          {navCore.map(({ id, label, icon: Icon, count }) => (
            <a
              key={id}
              href={id === 'overview' ? '#/dashboard' : `#/dashboard/${id}`}
              className={activeView === id ? 'selected' : ''}
              onClick={e => { e.preventDefault(); navigate(id) }}
            >
              <Icon size={17} />
              <span>{label}</span>
              {count !== undefined && <span className="db-nav-count">{count}</span>}
            </a>
          ))}
        </nav>

        <span className="db-nav-group-label">Operations & Admin</span>
        <nav className="db-nav" aria-label="Operations navigation">
          {navOps.map(({ id, label, icon: Icon }) => (
            <a
              key={id}
              href={`#/dashboard/${id}`}
              className={activeView === id ? 'selected' : ''}
              onClick={e => { e.preventDefault(); navigate(id) }}
            >
              <Icon size={17} />
              <span>{label}</span>
            </a>
          ))}
        </nav>

        <div className="db-sidebar-spacer" />

        <div className="db-profile-wrap">
          <button
            type="button"
            className="db-profile-btn"
            aria-haspopup="menu"
            aria-expanded={openMenu === 'profile'}
            onClick={() => setOpenMenu(openMenu === 'profile' ? '' : 'profile')}
          >
            <span className="db-avatar">{displayInitials}</span>
            <span>
              <strong>{displayName}</strong>
              <small>{displayRole}</small>
            </span>
            <MoreHorizontal size={17} color="#94A3B8" />
          </button>

          <AnimatePresence>
            {openMenu === 'profile' && (
              <motion.div
                className="db-dropdown db-profile-dropdown"
                role="menu"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.15 }}
              >
                <div className="db-dropdown-head">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className="db-avatar">{displayInitials}</span>
                    <div><strong>{displayName}</strong><small>{displayEmail}</small></div>
                  </div>
                </div>
                <button type="button" className="db-dropdown-item" onClick={() => { setShowProfileCard(true); setOpenMenu('') }}><UsersRound size={15} /> My Profile</button>
                <button type="button" className="db-dropdown-item" onClick={() => navigate('settings')}><Settings size={15} /> Workspace Settings</button>
                <div className="db-dropdown-divider" />
                <button type="button" className="db-dropdown-item danger" onClick={handleLogout}><LogOut size={15} /> {isAuthenticated ? 'Log out' : 'Sign in'}</button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </aside>

      <div className="db-main">
        <header className="db-topbar">
          <div className="db-topbar-left">
            <button type="button" className="icon-btn db-mobile-menu-btn" onClick={() => setMobileOpen(v => !v)} aria-label="Toggle sidebar">
              <Menu size={18} />
            </button>
            <div className="db-breadcrumb">
              <span>Workspace</span>
              <span>/</span>
              <strong>{showCreate ? 'Create Agent' : meta.label}</strong>
            </div>
          </div>

          <button type="button" className="wf-search db-topbar-search" onClick={() => setCmdOpen(true)} aria-label="Quick search">
            <Search size={15} />
            <span style={{ flex: 1, textAlign: 'left', fontSize: 13 }}>Jump to agents, workflows, pages...</span>
            <kbd>⌘ K</kbd>
          </button>

          <div className="db-topbar-actions">
            <div style={{ position: 'relative' }}>
              <button type="button" className="icon-btn" aria-label="Notifications" onClick={() => setOpenMenu(openMenu === 'notifications' ? '' : 'notifications')}>
                <Bell size={17} />
                <span className="db-notif-dot" />
              </button>
              <AnimatePresence>
                {openMenu === 'notifications' && (
                  <motion.div className="db-dropdown db-topbar-dropdown" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.15 }}>
                    <div className="db-dropdown-head">
                      <div><strong>Notifications</strong><small>Recent workspace activity</small></div>
                      <button type="button" className="icon-btn sm" onClick={() => setOpenMenu('')}><X size={14} /></button>
                    </div>
                    <div className="db-notif-item"><span className="db-notif-icon tone-green"><CircleCheck size={14} /></span><div><strong>Invoice automation completed</strong><small>2 minutes ago</small></div></div>
                    <div className="db-notif-item"><span className="db-notif-icon tone-orange"><Clock3 size={14} /></span><div><strong>Review needed: Onboarding Flow</strong><small>15 minutes ago</small></div></div>
                    <div className="db-notif-item"><span className="db-notif-icon tone-red"><CircleAlert size={14} /></span><div><strong>Contract Analysis failed</strong><small>2 hours ago</small></div></div>
                    <button type="button" className="db-dropdown-item" style={{ justifyContent: 'center', color: 'var(--color-primary)', fontWeight: 600, marginTop: 4 }} onClick={() => navigate('executions')}>
                      Open execution activity <ArrowRight size={13} />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button type="button" className="btn btn-primary btn-sm" onClick={() => { navigate('workflows'); setWorkflowOpenKey(k => k + 1) }}>
              <Plus size={15} /> <span className="db-hide-sm">New Workflow</span>
            </button>
          </div>
        </header>

        <main className="db-content">
          {!showCreate && (
            <div className="db-page-header">
              <div>
                <span className="db-page-eyebrow">Workspace</span>
                <h1>{meta.title}</h1>
                <p>{meta.desc}</p>
              </div>
              {(activeView === 'overview' || activeView === 'agents') && (
                <button type="button" className="btn btn-primary" onClick={() => openCreateAgent()}>
                  <Plus size={16} /> Create Agent
                </button>
              )}
            </div>
          )}

          <NoticeBanner tone={noticeTone} message={notice} onDismiss={() => setNotice('')} />

          <AnimatePresence mode="wait">
            <motion.div
              key={showCreate ? 'create-agent' : activeView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              {showCreate ? (
                <AgentCreationPage
                  initialName={agentPrefill.name}
                  initialRole={agentPrefill.role}
                  initialInstructions={agentPrefill.instructions}
                  saving={agentSaving}
                  onCancel={() => setShowCreate(false)}
                  onCreate={createAgent}
                  onNotice={msg => { setNoticeTone('info'); setNotice(msg) }}
                />
              ) : activeView === 'overview' ? (
                <OverviewView
                  agents={agents}
                  onToggleAgent={toggleAgent}
                  onNavigate={navigate}
                  onCreateAgent={() => openCreateAgent()}
                  onNotice={setNotice}
                />
              ) : activeView === 'agents' ? (
                <AgentsStudioView
                  agents={agents}
                  loading={agentsLoading}
                  onToggle={toggleAgent}
                  onUpdate={updateAgent}
                  onDelete={deleteAgent}
                  onCreate={openCreateAgent}
                  onNotice={msg => { setNoticeTone('info'); setNotice(msg) }}
                />
              ) : activeView === 'video-agents' ? (
                <VideoAgentsView />
              ) : activeView === 'workflows' ? (
                <WorkflowsView openKey={workflowOpenKey} />
              ) : activeView === 'tasks' ? (
                <TasksView />
              ) : activeView === 'knowledge' ? (
                <KnowledgeBaseView onOpenAgents={() => navigate('agents')} />
              ) : activeView === 'integrations' ? (
                <IntegrationsView />
              ) : activeView === 'executions' ? (
                <ExecutionsView />
              ) : activeView === 'analytics' ? (
                <AnalyticsView />
              ) : activeView === 'team' ? (
                <TeamView />
              ) : activeView === 'billing' ? (
                <BillingView />
              ) : (
                <SettingsView />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Quick Switcher (Cmd+K) */}
      <Modal open={cmdOpen} onClose={() => { setCmdOpen(false); setCmdQuery('') }} title="Quick Navigation" subtitle="Jump to any page inside Workforce AI" icon={Search} width={440}>
        <div style={{ display: 'grid', gap: 10 }}>
          <input className="wf-input" autoFocus value={cmdQuery} onChange={e => setCmdQuery(e.target.value)} placeholder="Type a page name..." />
          <div style={{ display: 'grid', gap: 4, maxHeight: 300, overflowY: 'auto' }}>
            {cmdItems.map(({ id, label, icon: Icon }) => (
              <button key={id} type="button" className="db-dropdown-item" onClick={() => { navigate(id); setCmdOpen(false); setCmdQuery('') }}>
                <Icon size={16} color="#635BFF" />
                <span style={{ flex: 1, fontWeight: 500 }}>{label}</span>
                <ArrowRight size={14} color="#94A3B8" />
              </button>
            ))}
          </div>
        </div>
      </Modal>

      {/* Profile Modal */}
      <Modal open={showProfileCard} onClose={() => setShowProfileCard(false)} title={displayName} subtitle={displayEmail} icon={UsersRound} width={400}>
        <div style={{ display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderRadius: 12, background: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
            <span style={{ fontSize: 13, color: 'var(--color-body)' }}>Role</span>
            <span className="chip" style={{ background: 'var(--color-primary-soft)', color: 'var(--color-primary)', fontWeight: 600 }}><ShieldCheck size={12} /> {displayRole}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderRadius: 12, background: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
            <span style={{ fontSize: 13, color: 'var(--color-body)' }}>Organization</span>
            <strong style={{ fontSize: 13 }}>{orgName}</strong>
          </div>
          {organization?.slug && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderRadius: 12, background: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
              <span style={{ fontSize: 13, color: 'var(--color-body)' }}>Slug</span>
              <code style={{ fontSize: 12, color: 'var(--color-primary)' }}>{organization.slug}</code>
            </div>
          )}
          <button type="button" className="btn btn-primary" onClick={() => { setShowProfileCard(false); navigate('settings') }}>
            Manage workspace settings <ArrowRight size={14} />
          </button>
        </div>
      </Modal>
    </div>
  )
}
