import React, { useState } from 'react'
import {
  Activity, CircleAlert, CircleCheck, Eye, Mail, Plus, Search,
  ShieldCheck, Trash2, UsersRound, Workflow
} from 'lucide-react'
import { starterTeamMembers } from '../../data/platformData'
import { EmptyState, Modal, NoticeBanner, StatusPill } from '../../components/ui/Primitives'

export function TeamView() {
  const [members, setMembers] = useState(() => {
    try { return JSON.parse(window.localStorage.getItem('workforce-ai-team') || 'null') || starterTeamMembers }
    catch { return starterTeamMembers }
  })
  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('All roles')
  const [statusFilter, setStatusFilter] = useState('All members')
  const [showInvite, setShowInvite] = useState(false)
  const [inviteName, setInviteName] = useState('')
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('Builder')
  const [notice, setNotice] = useState('')

  const saveMembers = next => { setMembers(next); window.localStorage.setItem('workforce-ai-team', JSON.stringify(next)) }
  const activeMembers = members.filter(m => m.status === 'Active').length
  const pendingInvites = members.filter(m => m.status === 'Pending').length
  const roles = ['All roles', 'Admin', 'Builder', 'Operator', 'Viewer', 'Owner']
  const visible = members.filter(m =>
    (roleFilter === 'All roles' || m.role === roleFilter) &&
    (statusFilter === 'All members' || m.status === statusFilter) &&
    `${m.name} ${m.email} ${m.role}`.toLowerCase().includes(query.toLowerCase())
  )

  const invite = e => {
    e.preventDefault()
    const email = inviteEmail.trim().toLowerCase()
    if (!email || members.some(m => m.email.toLowerCase() === email)) {
      setNotice(email ? 'This person is already in the workspace.' : 'Enter a valid email address.')
      return
    }
    const name = inviteName.trim() || email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
    const initials = name.split(/\s+/).slice(0, 2).map(p => p[0]?.toUpperCase()).join('') || 'TM'
    saveMembers([...members, { id: `member-${Date.now()}`, name, email, role: inviteRole, status: 'Pending', joined: 'Invite sent just now', initials, tone: 'blue' }])
    setInviteName(''); setInviteEmail(''); setInviteRole('Builder'); setShowInvite(false)
    setNotice(`Invitation prepared for ${email}. Email delivery requires a connected mail service.`)
  }

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <section className="db-dark-banner">
        <div>
          <span className="eyebrow dark"><UsersRound size={13} /> Workspace People & Access</span>
          <h2>Good work takes a team.</h2>
          <p>Invite teammates, assign granular workspace roles, and govern who can build, operate, and review AI agents.</p>
        </div>
        <button type="button" className="btn btn-white" onClick={() => setShowInvite(true)}>
          <Plus size={16} /> Invite Member
        </button>
      </section>

      <NoticeBanner tone="success" message={notice} onDismiss={() => setNotice('')} />

      <div className="db-kpi-grid three">
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Total Members</span><span className="db-kpi-icon tone-purple"><UsersRound size={16} /></span></div><div className="db-kpi-value">{members.length}</div><div className="db-kpi-delta">Across workspace</div></article>
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Active Members</span><span className="db-kpi-icon tone-green"><CircleCheck size={16} /></span></div><div className="db-kpi-value">{activeMembers}</div><div className="db-kpi-delta">Can access workspace</div></article>
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Pending Invites</span><span className="db-kpi-icon tone-orange"><Mail size={16} /></span></div><div className="db-kpi-value">{pendingInvites}</div><div className="db-kpi-delta">Waiting to join</div></article>
      </div>

      <section className="wf-panel" style={{ overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--color-border-subtle)' }}>
          <label className="wf-search" style={{ flex: '1 1 220px', maxWidth: 300 }}><Search size={14} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search by name or email..." /></label>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <select className="wf-select" style={{ width: 'auto', minHeight: 36, fontSize: 13 }} value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
              {roles.map(r => <option key={r}>{r}</option>)}
            </select>
            <select className="wf-select" style={{ width: 'auto', minHeight: 36, fontSize: 13 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              <option>All members</option><option>Active</option><option>Pending</option>
            </select>
          </div>
        </div>

        <div className="wf-table-wrap">
          <table className="wf-table">
            <thead><tr><th>Member</th><th>Role</th><th>Status</th><th>Joined</th><th /></tr></thead>
            <tbody>
              {visible.map(m => (
                <tr key={m.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span className={`db-avatar tone-${m.tone}`}>{m.initials}</span>
                      <div><strong style={{ display: 'block', color: 'var(--color-heading)', fontSize: 13.5 }}>{m.name}</strong><small style={{ color: 'var(--color-muted)', fontSize: 12 }}>{m.email}</small></div>
                    </div>
                  </td>
                  <td>
                    {m.role === 'Owner' ? (
                      <span className="chip" style={{ background: 'var(--color-primary-soft)', color: 'var(--color-primary)', fontWeight: 600 }}><ShieldCheck size={12} /> Owner</span>
                    ) : (
                      <select
                        className="wf-select"
                        style={{ width: 'auto', minHeight: 32, padding: '2px 8px', fontSize: 12.5 }}
                        value={m.role}
                        onChange={e => saveMembers(members.map(p => p.id === m.id ? { ...p, role: e.target.value } : p))}
                      >
                        <option>Admin</option><option>Builder</option><option>Operator</option><option>Viewer</option>
                      </select>
                    )}
                  </td>
                  <td><StatusPill status={m.status} /></td>
                  <td style={{ color: 'var(--color-muted)' }}>{m.joined}</td>
                  <td>
                    {m.role !== 'Owner' && (
                      <button type="button" className="icon-btn sm" aria-label={`Remove ${m.name}`} onClick={() => { saveMembers(members.filter(p => p.id !== m.id)); setNotice(`Removed ${m.name}.`) }}>
                        <Trash2 size={14} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {visible.length === 0 && <EmptyState icon={UsersRound} title="No matching members" description="Try another search or filter." />}
        </div>
      </section>

      <div className="db-kpi-grid four">
        {[
          { icon: ShieldCheck, tone: 'purple', name: 'Admin', desc: 'Manage members, billing, settings, and all workspace resources.' },
          { icon: Workflow, tone: 'blue', name: 'Builder', desc: 'Create and edit agents, workflows, and knowledge sources.' },
          { icon: Activity, tone: 'green', name: 'Operator', desc: 'Run workflows, handle reviews, and monitor activity.' },
          { icon: Eye, tone: 'orange', name: 'Viewer', desc: 'View resources, analytics, and execution history.' },
        ].map(({ icon: Icon, tone, name, desc }) => (
          <article key={name} className="wf-panel db-panel-pad" style={{ display: 'grid', gap: 8 }}>
            <span className={`db-kpi-icon tone-${tone}`}><Icon size={16} /></span>
            <h3 style={{ fontSize: 15 }}>{name}</h3>
            <p style={{ fontSize: 12.5, lineHeight: 1.5 }}>{desc}</p>
          </article>
        ))}
      </div>

      <Modal open={showInvite} onClose={() => setShowInvite(false)} title="Invite a teammate" subtitle="Send a workspace invite and choose their initial role." icon={Mail}>
        <form onSubmit={invite} style={{ display: 'grid', gap: 14 }}>
          <div className="wf-field"><span>Name</span><input className="wf-input" value={inviteName} onChange={e => setInviteName(e.target.value)} placeholder="e.g. Alex Morgan" /></div>
          <div className="wf-field"><span>Email address</span><input className="wf-input" required type="email" value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} placeholder="alex@company.com" /></div>
          <div className="wf-field">
            <span>Workspace role</span>
            <select className="wf-select" value={inviteRole} onChange={e => setInviteRole(e.target.value)}>
              <option>Admin</option><option>Builder</option><option>Operator</option><option>Viewer</option>
            </select>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setShowInvite(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary"><Mail size={14} /> Send Invite</button>
          </div>
        </form>
      </Modal>

      <div className="wf-proto-note"><CircleAlert size={15} /><span><strong>Prototype team controls.</strong> Member and role updates persist in this browser.</span></div>
    </div>
  )
}
