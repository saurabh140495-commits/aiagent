import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Activity, ArrowRight, BarChart3, Bell, Bot, BriefcaseBusiness,
  ChevronDown, CircleAlert, CircleCheck, Clock3, Database, LayoutDashboard,
  ListTodo, LogOut, Menu, MoreHorizontal, Plug, Plus, Search, Settings,
  ShieldCheck, UsersRound, Workflow, X
} from 'lucide-react'
import { starterAgents } from '../../data/platformData'
import { BrandMark, Modal, NoticeBanner } from '../../components/ui/Primitives'
import { OverviewView } from './OverviewView'
import { AgentCreationPage, AgentsStudioView } from './AgentStudioView'
import { WorkflowsView } from './WorkflowsView'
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
  const [workflowOpenKey, setWorkflowOpenKey] = useState(0)
  const [openMenu, setOpenMenu] = useState('')
  const [showProfileCard, setShowProfileCard] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [cmdOpen, setCmdOpen] = useState(false)
  const [cmdQuery, setCmdQuery] = useState('')

  useEffect(() => {
    if (VIEW_META[initialView]) setActiveView(initialView)
  }, [initialView])

  useEffect(() => {
    window.localStorage.setItem('workforce-ai-agents', JSON.stringify(agents.map(({ icon, ...a }) => a)))
  }, [agents])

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

  const createAgent = config => {
    const name = config.name.trim()
    if (!name) return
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
    setNotice(`${name} is ready. Connect a workflow to start using it.`)
  }

  const toggleAgent = name => setAgents(curr => curr.map(a =>
    a.name === name ? { ...a, status: a.status === 'Active' ? 'Paused' : 'Active', state: a.status === 'Active' ? 'waiting' : 'running', updated: 'Just now' } : a
  ))

  const updateAgent = (name, changes) => setAgents(curr => curr.map(a =>
    a.name === name ? { ...a, ...changes, originalName: changes.name && changes.name !== a.name ? (a.originalName || a.name) : a.originalName, updated: 'Just now' } : a
  ))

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

  const meta = VIEW_META[activeView] || VIEW_META.overview
  const cmdItems = [...navCore, ...navOps].filter(item => item.label.toLowerCase().includes(cmdQuery.toLowerCase()))

  return (
    <div className="db-shell">
      {mobileOpen && <div className="db-sidebar-backdrop" onClick={() => setMobileOpen(false)} />}

      <aside className={`db-sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="db-sidebar-brand">
          <BrandMark size="sm" showSubtitle={false} href="#/" />
        </div>

        <button type="button" className="db-workspace-btn" onClick={() => navigate('settings')}>
          <span className="db-ws-avatar">N</span>
          <span>
            <strong>Northstar Studio</strong>
            <small>Growth plan</small>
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
            <span className="db-avatar">JD</span>
            <span>
              <strong>Jordan Davis</strong>
              <small>Workspace admin</small>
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
                    <span className="db-avatar">JD</span>
                    <div><strong>Jordan Davis</strong><small>jordan@northstar.example</small></div>
                  </div>
                </div>
                <button type="button" className="db-dropdown-item" onClick={() => { setShowProfileCard(true); setOpenMenu('') }}><UsersRound size={15} /> My Profile</button>
                <button type="button" className="db-dropdown-item" onClick={() => navigate('settings')}><Settings size={15} /> Workspace Settings</button>
                <div className="db-dropdown-divider" />
                <button type="button" className="db-dropdown-item danger" onClick={() => { setOpenMenu(''); window.location.hash = '/sign-in' }}><LogOut size={15} /> Log out</button>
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

          <NoticeBanner tone="success" message={notice} onDismiss={() => setNotice('')} />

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
                  onCancel={() => setShowCreate(false)}
                  onCreate={createAgent}
                  onNotice={setNotice}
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
                  onToggle={toggleAgent}
                  onUpdate={updateAgent}
                  onCreate={openCreateAgent}
                  onNotice={setNotice}
                />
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
      <Modal open={showProfileCard} onClose={() => setShowProfileCard(false)} title="Jordan Davis" subtitle="jordan@northstar.example" icon={UsersRound} width={400}>
        <div style={{ display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderRadius: 12, background: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
            <span style={{ fontSize: 13, color: 'var(--color-body)' }}>Role</span>
            <span className="chip" style={{ background: 'var(--color-primary-soft)', color: 'var(--color-primary)', fontWeight: 600 }}><ShieldCheck size={12} /> Workspace admin</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderRadius: 12, background: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
            <span style={{ fontSize: 13, color: 'var(--color-body)' }}>Workspace</span>
            <strong style={{ fontSize: 13 }}>Northstar Studio</strong>
          </div>
          <button type="button" className="btn btn-primary" onClick={() => { setShowProfileCard(false); navigate('settings') }}>
            Manage workspace settings <ArrowRight size={14} />
          </button>
        </div>
      </Modal>
    </div>
  )
}
