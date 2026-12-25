import React, { useState } from 'react'
import { Check, CircleAlert, ScrollText, Settings, ShieldCheck, UsersRound } from 'lucide-react'
import { NoticeBanner, StatusPill } from '../../components/ui/Primitives'

export function SettingsView() {
  const [section, setSection] = useState('Workspace profile')
  const [profile, setProfile] = useState(() => {
    try { return { name: 'Northstar Studio', slug: 'northstar-studio', timezone: 'America/Los_Angeles', language: 'English', ...JSON.parse(window.localStorage.getItem('workforce-ai-settings-profile') || '{}') } }
    catch { return { name: 'Northstar Studio', slug: 'northstar-studio', timezone: 'America/Los_Angeles', language: 'English' } }
  })
  const [preferences, setPreferences] = useState(() => {
    try { return { emailSummary: true, executionAlerts: true, weeklyReport: false, compactTables: false, ...JSON.parse(window.localStorage.getItem('workforce-ai-settings-preferences') || '{}') } }
    catch { return { emailSummary: true, executionAlerts: true, weeklyReport: false, compactTables: false } }
  })
  const [security, setSecurity] = useState(() => {
    try { return { requireMfa: true, sessionAlerts: true, restrictInvites: false, ...JSON.parse(window.localStorage.getItem('workforce-ai-settings-security') || '{}') } }
    catch { return { requireMfa: true, sessionAlerts: true, restrictInvites: false } }
  })
  const [notice, setNotice] = useState('')

  const sections = [
    { name: 'Workspace profile', icon: UsersRound },
    { name: 'Preferences', icon: Settings },
    { name: 'Security', icon: ShieldCheck },
    { name: 'API & access', icon: ScrollText },
  ]

  const saveProfile = e => {
    e.preventDefault()
    window.localStorage.setItem('workforce-ai-settings-profile', JSON.stringify(profile))
    setNotice('Workspace profile saved in this browser.')
  }

  const toggleSetting = (group, key) => {
    const curr = group === 'preferences' ? preferences : security
    const next = { ...curr, [key]: !curr[key] }
    if (group === 'preferences') { setPreferences(next); window.localStorage.setItem('workforce-ai-settings-preferences', JSON.stringify(next)) }
    else { setSecurity(next); window.localStorage.setItem('workforce-ai-settings-security', JSON.stringify(next)) }
  }

  const switchRow = (title, detail, checked, onClick) => (
    <div className="settings-switch-row" key={title}>
      <span><strong>{title}</strong><small>{detail}</small></span>
      <button type="button" role="switch" aria-checked={checked} className={`wf-switch ${checked ? 'on' : ''}`} onClick={onClick}><i /></button>
    </div>
  )

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <NoticeBanner tone="success" message={notice} onDismiss={() => setNotice('')} />

      <div className="settings-layout">
        <nav className="settings-nav" aria-label="Settings sections">
          {sections.map(({ name, icon: Icon }) => (
            <button key={name} type="button" className={section === name ? 'selected' : ''} onClick={() => { setSection(name); setNotice('') }}>
              <Icon size={16} />{name}
            </button>
          ))}
        </nav>

        <section className="wf-panel db-panel-pad" style={{ display: 'grid', gap: 18 }}>
          {section === 'Workspace profile' && (
            <>
              <div className="wf-panel-head" style={{ marginBottom: 0 }}>
                <div><h2>Workspace profile</h2><p>Update your workspace identity and regional defaults.</p></div>
                <StatusPill status="active" label="All saved" />
              </div>
              <form onSubmit={saveProfile} style={{ display: 'grid', gap: 14, maxWidth: 560 }}>
                <div className="wf-field"><span>Workspace name</span><input className="wf-input" value={profile.name} onChange={e => setProfile({ ...profile, name: e.target.value })} /></div>
                <div className="wf-field">
                  <span>Workspace URL</span>
                  <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--color-border)', borderRadius: 10, overflow: 'hidden', background: 'var(--color-bg)' }}>
                    <span style={{ padding: '0 12px', fontSize: 13, color: 'var(--color-muted)' }}>workforce.ai/</span>
                    <input className="wf-input" style={{ border: 0, borderRadius: 0 }} value={profile.slug} onChange={e => setProfile({ ...profile, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })} />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="wf-field"><span>Time zone</span><select className="wf-select" value={profile.timezone} onChange={e => setProfile({ ...profile, timezone: e.target.value })}><option>America/Los_Angeles</option><option>America/New_York</option><option>Europe/London</option><option>Asia/Kolkata</option><option>Asia/Singapore</option></select></div>
                  <div className="wf-field"><span>Language</span><select className="wf-select" value={profile.language} onChange={e => setProfile({ ...profile, language: e.target.value })}><option>English</option><option>Spanish</option><option>French</option><option>Hindi</option></select></div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 6 }}>
                  <button type="submit" className="btn btn-primary"><Check size={15} /> Save changes</button>
                </div>
              </form>
            </>
          )}

          {section === 'Preferences' && (
            <>
              <div><h2>Preferences</h2><p>Control notifications and workspace display density.</p></div>
              <div>
                {switchRow('Email activity summary', 'Receive a digest of important workspace activity.', preferences.emailSummary, () => toggleSetting('preferences', 'emailSummary'))}
                {switchRow('Execution alerts', 'Notify you when a workflow fails or needs review.', preferences.executionAlerts, () => toggleSetting('preferences', 'executionAlerts'))}
                {switchRow('Weekly usage report', 'Get a weekly summary of tasks, agents, and usage.', preferences.weeklyReport, () => toggleSetting('preferences', 'weeklyReport'))}
                {switchRow('Compact tables', 'Show more rows in execution and member lists.', preferences.compactTables, () => toggleSetting('preferences', 'compactTables'))}
              </div>
            </>
          )}

          {section === 'Security' && (
            <>
              <div className="wf-panel-head" style={{ marginBottom: 0 }}>
                <div><h2>Security</h2><p>Review sign-in and access safeguards.</p></div>
                <StatusPill status="active" label="Good standing" />
              </div>
              <div>
                {switchRow('Require multi-factor authentication', 'Ask members for a second sign-in factor.', security.requireMfa, () => toggleSetting('security', 'requireMfa'))}
                {switchRow('New sign-in alerts', 'Notify admins about unrecognized sign-ins.', security.sessionAlerts, () => toggleSetting('security', 'sessionAlerts'))}
                {switchRow('Restrict invitations to admins', 'Only admins can invite new workspace members.', security.restrictInvites, () => toggleSetting('security', 'restrictInvites'))}
              </div>
            </>
          )}

          {section === 'API & access' && (
            <>
              <div><h2>API & Access</h2><p>Connect your apps and services to the Workforce AI API.</p></div>
              <div style={{ padding: 16, borderRadius: 14, background: 'var(--color-bg)', border: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                <div>
                  <strong style={{ display: 'block', fontSize: 13.5 }}>Workspace Endpoint</strong>
                  <code style={{ fontSize: 12.5, color: 'var(--color-primary)' }}>https://api.workforce.ai/v1</code>
                </div>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setNotice('The API endpoint is a placeholder for this prototype.')}>Copy</button>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>API Keys</strong>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => setNotice('API key generation requires a secure backend API.')}>+ Create API Key</button>
              </div>
              <div className="wf-notice warning" style={{ marginBottom: 0 }}><CircleAlert size={15} /><span>Never embed secret API keys in browser code or public repositories.</span></div>
            </>
          )}
        </section>
      </div>

      <div className="wf-proto-note"><CircleAlert size={15} /><span><strong>Prototype settings.</strong> Changes persist locally in this browser.</span></div>
    </div>
  )
}
