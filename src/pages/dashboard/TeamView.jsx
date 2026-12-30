import React, { useEffect, useState } from 'react'
import {
  Activity, CircleAlert, CircleCheck, Copy, Eye, Mail, Plus, Search,
  ShieldCheck, Trash2, UsersRound, Workflow
} from 'lucide-react'
import { starterTeamMembers } from '../../data/platformData'
import { useAuth } from '../../context/AuthContext'
import { orgApi } from '../../lib/api'
import { EmptyState, Modal, NoticeBanner, StatusPill } from '../../components/ui/Primitives'

const tones = ['purple', 'blue', 'green', 'orange', 'red']

function loadDemoMembers() {
  try {
    const saved = JSON.parse(window.localStorage.getItem('workforce-ai-team') || 'null')
    return Array.isArray(saved) ? saved : starterTeamMembers
  } catch {
    return starterTeamMembers
  }
}

function mapMember(user, index) {
  const name = user.full_name || user.name || user.email || 'Workspace member'
  return {
    id: user.id,
    name,
    email: user.email,
    role: user.role,
    status: user.status || 'Active',
    joined: user.created_at ? new Date(user.created_at).toLocaleDateString() : 'Active',
    initials: name.split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase() || '').join('') || 'U',
    tone: tones[index % tones.length],
  }
}

function mapInvitation(invitation) {
  return {
    id: `invite-${invitation.id}`,
    invitationId: invitation.id,
    name: invitation.full_name,
    email: invitation.email,
    role: invitation.role,
    status: 'Pending',
    joined: `Expires ${new Date(invitation.expires_at).toLocaleDateString()}`,
    initials: invitation.full_name.split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase() || '').join('') || 'U',
    tone: 'blue',
    isInvitation: true,
  }
}

export function TeamView() {
  const { isAuthenticated, token, user, initializing } = useAuth()
  const [members, setMembers] = useState(() => token ? [] : loadDemoMembers())
  const [invitations, setInvitations] = useState([])
  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('All roles')
  const [statusFilter, setStatusFilter] = useState('All members')
  const [showInvite, setShowInvite] = useState(false)
  const [inviteName, setInviteName] = useState('')
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('Builder')
  const [inviteError, setInviteError] = useState('')
  const [notice, setNotice] = useState('')
  const [noticeTone, setNoticeTone] = useState('success')
  const [inviteLink, setInviteLink] = useState('')
  const [loading, setLoading] = useState(() => Boolean(token && initializing))
  const [savingInvite, setSavingInvite] = useState(false)
  const [busyMemberId, setBusyMemberId] = useState(null)

  const canManageTeam = ['Owner', 'Admin'].includes(user?.role)
  const showNotice = (message, tone = 'success') => {
    setNoticeTone(tone)
    setNotice(message)
  }
  const saveDemoMembers = next => {
    setMembers(next)
    window.localStorage.setItem('workforce-ai-team', JSON.stringify(next))
  }

  useEffect(() => {
    if (initializing) return
    if (!isAuthenticated || !token) {
      setMembers(loadDemoMembers())
      setInvitations([])
      setLoading(false)
      return
    }
    let active = true
    setMembers([])
    setInvitations([])
    setLoading(true)
    setNotice('')
    Promise.all([orgApi.members(token), orgApi.invitations(token)])
      .then(([rows, pending]) => {
        if (!active) return
        if (!Array.isArray(rows) || !Array.isArray(pending)) {
          throw new Error('agent-api returned an invalid team response.')
        }
        setMembers(rows.map(mapMember))
        setInvitations(pending.map(mapInvitation))
      })
      .catch(err => { if (active) showNotice(err.message || 'Could not load workspace team.', 'error') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [initializing, isAuthenticated, token])

  const activeMembers = members.filter(m => m.status === 'Active').length
  const pendingInvites = invitations.length + members.filter(m => m.status === 'Pending').length
  const roles = ['All roles', 'Admin', 'Builder', 'Operator', 'Viewer', 'Owner']
  const displayedMembers = [
    ...members,
    ...invitations,
  ]
  const visible = displayedMembers.filter(m =>
    (roleFilter === 'All roles' || m.role === roleFilter) &&
    (statusFilter === 'All members' || m.status === statusFilter) &&
    `${m.name} ${m.email} ${m.role}`.toLowerCase().includes(query.toLowerCase())
  )

  const updateRole = async (member, role) => {
    if (!isAuthenticated) {
      saveDemoMembers(members.map(item => item.id === member.id ? { ...item, role } : item))
      return
    }
    setBusyMemberId(member.id)
    try {
      const updated = await orgApi.updateMember(member.id, { role }, token)
      setMembers(curr => curr.map(item => item.id === member.id ? { ...mapMember(updated, 0), tone: member.tone } : item))
      showNotice(`${member.name}'s role updated to ${role}.`)
    } catch (err) {
      showNotice(err.message || 'Could not update team member role.', 'error')
    } finally {
      setBusyMemberId(null)
    }
  }

  const removeTeamEntry = async member => {
    setBusyMemberId(member.id)
    try {
      if (isAuthenticated) {
        if (member.isInvitation) {
          await orgApi.revokeInvitation(member.invitationId, token)
          setInvitations(curr => curr.filter(invitation => invitation.invitationId !== member.invitationId))
        } else {
          await orgApi.removeMember(member.id, token)
          setMembers(curr => curr.filter(item => item.id !== member.id))
        }
      } else {
        saveDemoMembers(members.filter(item => item.id !== member.id))
      }
      showNotice(member.isInvitation ? `Invitation for ${member.email} revoked.` : `Removed ${member.name}.`)
    } catch (err) {
      showNotice(err.message || 'Could not remove team entry.', 'error')
    } finally {
      setBusyMemberId(null)
    }
  }

  const copyInviteLink = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink)
      showNotice('Invitation link copied.')
    } catch {
      showNotice('Could not copy the invite link.', 'error')
    }
  }

  const invite = async e => {
    e.preventDefault()
    setInviteError('')
    const email = inviteEmail.trim().toLowerCase()
    if (!email || displayedMembers.some(m => m.email.toLowerCase() === email)) {
      const message = email ? 'This person is already in the workspace or has a pending invite.' : 'Enter a valid email address.'
      setInviteError(message)
      showNotice(message, 'error')
      return
    }
    const name = inviteName.trim() || email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
    setSavingInvite(true)
    try {
      if (isAuthenticated) {
        if (!canManageTeam) throw new Error('Only workspace Owners or Admins can invite teammates.')
        const invitation = await orgApi.createInvitation({ full_name: name, email, role: inviteRole }, token)
        setInvitations(curr => [mapInvitation(invitation), ...curr])
        setInviteLink(`${window.location.origin}/#/accept-invite?token=${encodeURIComponent(invitation.invite_token)}`)
        showNotice(`Invitation created for ${email}. Copy the invite link to share it.`)
      } else {
        const initials = name.split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase()).join('') || 'TM'
        saveDemoMembers([...members, { id: `member-${Date.now()}`, name, email, role: inviteRole, status: 'Pending', joined: 'Invite prepared in demo', initials, tone: 'blue' }])
        showNotice('Demo invitation is stored only in this browser.')
        setShowInvite(false)
      }
      setInviteName('')
      setInviteEmail('')
      setInviteRole('Builder')
    } catch (err) {
      const message = err.message || 'Could not create invitation.'
      setInviteError(message)
      showNotice(message, 'error')
    } finally {
      setSavingInvite(false)
    }
  }

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <section className="db-dark-banner">
        <div>
          <span className="eyebrow dark"><UsersRound size={13} /> Workspace People & Access</span>
          <h2>Good work takes a team.</h2>
          <p>Invite teammates, assign granular workspace roles, and govern who can build, operate, and review AI agents.</p>
        </div>
        {((!token && !initializing) || (isAuthenticated && canManageTeam)) && (
          <button type="button" className="btn btn-white" disabled={loading} onClick={() => { setInviteLink(''); setInviteError(''); setShowInvite(true) }}>
            <Plus size={16} /> Invite Member
          </button>
        )}
      </section>

      <NoticeBanner tone={noticeTone} message={notice} onDismiss={() => setNotice('')} />

      <div className="db-kpi-grid three">
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Total Members</span><span className="db-kpi-icon tone-purple"><UsersRound size={16} /></span></div><div className="db-kpi-value">{loading ? '…' : members.length}</div><div className="db-kpi-delta">Across workspace</div></article>
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Active Members</span><span className="db-kpi-icon tone-green"><CircleCheck size={16} /></span></div><div className="db-kpi-value">{loading ? '…' : activeMembers}</div><div className="db-kpi-delta">Can access workspace</div></article>
        <article className="db-kpi-card"><div className="db-kpi-top"><span>Pending Invites</span><span className="db-kpi-icon tone-orange"><Mail size={16} /></span></div><div className="db-kpi-value">{loading ? '…' : pendingInvites}</div><div className="db-kpi-delta">Waiting to join</div></article>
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
              {loading ? (
                <tr><td colSpan="5">Loading workspace members...</td></tr>
              ) : visible.map(m => (
                <tr key={m.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span className={`db-avatar tone-${m.tone}`}>{m.initials}</span>
                      <div><strong style={{ display: 'block', color: 'var(--color-heading)', fontSize: 13.5 }}>{m.name}</strong><small style={{ color: 'var(--color-muted)', fontSize: 12 }}>{m.email}</small></div>
                    </div>
                  </td>
                  <td>
                    {m.role === 'Owner' || m.isInvitation || (isAuthenticated && (!canManageTeam || m.id === user?.id)) ? (
                      <span className="chip" style={{ background: 'var(--color-primary-soft)', color: 'var(--color-primary)', fontWeight: 600 }}>
                        {m.role === 'Owner' && <ShieldCheck size={12} />} {m.role}
                      </span>
                    ) : (
                      <select
                        className="wf-select"
                        style={{ width: 'auto', minHeight: 32, padding: '2px 8px', fontSize: 12.5 }}
                        value={m.role}
                        disabled={busyMemberId === m.id}
                        onChange={e => updateRole(m, e.target.value)}
                      >
                        <option>Admin</option><option>Builder</option><option>Operator</option><option>Viewer</option>
                      </select>
                    )}
                  </td>
                  <td><StatusPill status={m.status} /></td>
                  <td style={{ color: 'var(--color-muted)' }}>{m.joined}</td>
                  <td>
                    {m.role !== 'Owner' && (!isAuthenticated || (canManageTeam && m.id !== user?.id)) && (
                      <button type="button" className="icon-btn sm" disabled={busyMemberId === m.id} aria-label={m.isInvitation ? `Revoke invite for ${m.email}` : `Remove ${m.name}`} onClick={() => removeTeamEntry(m)}>
                        <Trash2 size={14} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && visible.length === 0 && <EmptyState icon={UsersRound} title="No matching members" description="Try another search or filter." />}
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

      <Modal open={showInvite} onClose={() => { setShowInvite(false); setInviteLink(''); setInviteError('') }} title="Invite a teammate" subtitle={isAuthenticated ? 'Create a secure, expiring invite link to share with your teammate.' : 'Prepare a local demo invitation.'} icon={Mail}>
        {inviteLink ? (
          <div style={{ display: 'grid', gap: 14 }}>
            <div className="wf-notice success" style={{ marginBottom: 0 }}>
              <CircleCheck size={16} />
              <span>Invitation created. The link expires in seven days. Share it directly; email delivery is not configured.</span>
            </div>
            <div className="wf-field">
              <span>Invitation link</span>
              <input className="wf-input" readOnly value={inviteLink} onFocus={e => e.target.select()} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn btn-secondary" onClick={() => { setShowInvite(false); setInviteLink('') }}>Close</button>
              <button type="button" className="btn btn-primary" onClick={copyInviteLink}>
                <Copy size={14} /> Copy Invite Link
              </button>
            </div>
          </div>
        ) : (
        <form onSubmit={invite} style={{ display: 'grid', gap: 14 }}>
          {inviteError && <div className="wf-notice error" role="alert" style={{ marginBottom: 0 }}><CircleAlert size={16} /><span>{inviteError}</span></div>}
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
            <button type="submit" className="btn btn-primary" disabled={savingInvite}><Mail size={14} /> {savingInvite ? 'Creating...' : isAuthenticated ? 'Create Invite Link' : 'Prepare Demo Invite'}</button>
          </div>
        </form>
        )}
      </Modal>

      <div className="wf-proto-note"><CircleAlert size={15} /><span>{isAuthenticated ? <><strong>Workspace team controls.</strong> Member roles, removals, and invitations are managed by agent-api.</> : <><strong>Demo team controls.</strong> Changes are saved only in this browser; sign in to manage a real workspace.</>}</span></div>
    </div>
  )
}
