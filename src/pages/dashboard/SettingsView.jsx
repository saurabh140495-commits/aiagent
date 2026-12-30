import React, { useEffect, useState } from 'react'
import { Check, CircleAlert, Copy, Plus, ScrollText, Settings, ShieldCheck, Trash2, UsersRound, X } from 'lucide-react'
import { EmptyState, NoticeBanner, StatusPill } from '../../components/ui/Primitives'
import { useAuth } from '../../context/AuthContext'
import { API_BASE_URL, settingsApi } from '../../lib/api'

const defaultProfile = { name: 'Northstar Studio', slug: 'northstar-studio', timezone: 'America/Toronto', language: 'English' }
const defaultPreferences = { emailSummary: true, executionAlerts: true, weeklyReport: false, compactTables: false }
const defaultSecurity = { requireMfa: true, sessionAlerts: true, restrictInvites: false }
const timezones = ['America/Toronto', 'America/Los_Angeles', 'America/New_York', 'Europe/London', 'Asia/Kolkata', 'Asia/Singapore', 'UTC']

function readLocalSetting(key, fallback) {
  try { return { ...fallback, ...JSON.parse(window.localStorage.getItem(key) || '{}') } }
  catch { return fallback }
}

export function SettingsView() {
  const { isAuthenticated, token, organization, user, initializing, updateOrganization } = useAuth()
  const [section, setSection] = useState('Workspace profile')
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingSetting, setSavingSetting] = useState(false)
  const [savingKey, setSavingKey] = useState(false)
  const [revokingKeyId, setRevokingKeyId] = useState(null)
  const [loadingSettings, setLoadingSettings] = useState(() => Boolean(token && initializing))
  const [loadingKeys, setLoadingKeys] = useState(() => Boolean(token && initializing))
  const [apiKeys, setApiKeys] = useState([])
  const [newKeyName, setNewKeyName] = useState('')
  const [createdSecret, setCreatedSecret] = useState('')
  const [profile, setProfile] = useState(() => token
    ? { name: '', slug: '', timezone: 'America/Toronto', language: 'English' }
    : readLocalSetting('workforce-ai-settings-profile', defaultProfile))
  const [preferences, setPreferences] = useState(() => token
    ? defaultPreferences
    : readLocalSetting('workforce-ai-settings-preferences', defaultPreferences))
  const [security, setSecurity] = useState(() => token
    ? defaultSecurity
    : readLocalSetting('workforce-ai-settings-security', defaultSecurity))
  const [notice, setNotice] = useState('')
  const [noticeTone, setNoticeTone] = useState('info')
  const canManageWorkspace = ['Owner', 'Admin'].includes(user?.role)
  const profileLoading = initializing || (isAuthenticated && !organization)

  const showNotice = (message, tone = 'success') => {
    setNoticeTone(tone)
    setNotice(message)
  }

  useEffect(() => {
    if (!organization) return
    setProfile({
      name: organization.name || '',
      slug: organization.slug || '',
      timezone: organization.timezone || 'UTC',
      language: organization.language || 'English',
    })
  }, [organization])

  useEffect(() => {
    if (initializing) return
    if (!isAuthenticated || !token) {
      setPreferences(readLocalSetting('workforce-ai-settings-preferences', defaultPreferences))
      setSecurity(readLocalSetting('workforce-ai-settings-security', defaultSecurity))
      setApiKeys([])
      setLoadingSettings(false)
      setLoadingKeys(false)
      return
    }

    let active = true
    setApiKeys([])
    setLoadingSettings(true)
    setLoadingKeys(true)
    settingsApi.getWorkspace(token)
      .then(data => {
        if (!active) return
        if (!data?.preferences || !data?.security) throw new Error('agent-api returned invalid workspace settings.')
        setPreferences(current => ({ ...current, ...data.preferences }))
        setSecurity(current => ({ ...current, ...data.security }))
      })
      .catch(err => { if (active) showNotice(err.message || 'Could not load workspace settings.', 'error') })
      .finally(() => { if (active) setLoadingSettings(false) })
    settingsApi.listApiKeys(token)
      .then(rows => {
        if (!active) return
        if (!Array.isArray(rows)) throw new Error('agent-api returned an invalid API keys response.')
        setApiKeys(rows)
      })
      .catch(err => { if (active) showNotice(err.message || 'Could not load API keys.', 'error') })
      .finally(() => { if (active) setLoadingKeys(false) })
    return () => { active = false }
  }, [initializing, isAuthenticated, token])

  const sections = [
    { name: 'Workspace profile', icon: UsersRound },
    { name: 'Preferences', icon: Settings },
    { name: 'Security', icon: ShieldCheck },
    { name: 'API & access', icon: ScrollText },
  ]

  const saveProfile = async e => {
    e.preventDefault()
    if (!profile.name.trim() || profile.slug.trim().length < 2) {
      showNotice('Workspace name and a URL slug of at least two characters are required.', 'error')
      return
    }
    if (isAuthenticated) {
      if (!canManageWorkspace) {
        showNotice('Only workspace Owners or Admins can update the profile.', 'error')
        return
      }
      setSavingProfile(true)
      try {
        await updateOrganization({
          name: profile.name.trim(),
          slug: profile.slug.trim(),
          timezone: profile.timezone,
          language: profile.language,
        })
        showNotice('Workspace profile saved to agent-api.')
      } catch (err) {
        showNotice(err.message || 'Could not update organization.', 'error')
      } finally {
        setSavingProfile(false)
      }
      return
    }
    try {
      window.localStorage.setItem('workforce-ai-settings-profile', JSON.stringify(profile))
      showNotice('Workspace profile saved locally. Sign in to sync with agent-api.', 'info')
    } catch (err) {
      showNotice(err.message || 'Could not save this profile in the browser.', 'error')
    }
  }

  const toggleSetting = async (group, key) => {
    if (savingSetting || loadingSettings) return
    const current = group === 'preferences' ? preferences : security
    const next = { ...current, [key]: !current[key] }
    const setter = group === 'preferences' ? setPreferences : setSecurity
    setter(next)
    setSavingSetting(true)
    try {
      if (isAuthenticated && token) {
        if (!canManageWorkspace) throw new Error('Only workspace Owners or Admins can update workspace settings.')
        const saved = await settingsApi.updateWorkspace({ [group]: next }, token)
        const serverValues = saved?.[group]
        if (serverValues) setter(serverValues)
        showNotice('Workspace setting saved to agent-api.')
      } else {
        window.localStorage.setItem(`workforce-ai-settings-${group}`, JSON.stringify(next))
        showNotice('Setting saved locally in this browser.', 'info')
      }
    } catch (err) {
      setter(current)
      showNotice(err.message || 'Could not update setting.', 'error')
    } finally {
      setSavingSetting(false)
    }
  }

  const handleCreateApiKey = async e => {
    e.preventDefault()
    if (!newKeyName.trim()) return
    if (!isAuthenticated || !token) {
      showNotice('Sign in as a workspace Owner or Admin to create API keys.', 'warning')
      return
    }
    if (!canManageWorkspace) {
      showNotice('Only workspace Owners or Admins can create API keys.', 'error')
      return
    }
    setSavingKey(true)
    try {
      const created = await settingsApi.createApiKey(newKeyName.trim(), token)
      if (!created?.secret_key) throw new Error('agent-api did not return the one-time API key secret.')
      setApiKeys(current => [created, ...current])
      setCreatedSecret(created.secret_key)
      setNewKeyName('')
      showNotice('API key created. Copy it now; the secret will not be shown again.')
    } catch (err) {
      showNotice(err.message || 'Could not create API key.', 'error')
    } finally {
      setSavingKey(false)
    }
  }

  const handleRevokeKey = async id => {
    if (!isAuthenticated || !token || !canManageWorkspace) {
      showNotice('Only workspace Owners or Admins can revoke API keys.', 'error')
      return
    }
    setRevokingKeyId(id)
    try {
      await settingsApi.revokeApiKey(id, token)
      setApiKeys(current => current.filter(key => key.id !== id))
      showNotice('API key revoked.')
    } catch (err) {
      showNotice(err.message || 'Could not revoke API key.', 'error')
    } finally {
      setRevokingKeyId(null)
    }
  }

  const copyText = async (value, label) => {
    try {
      await navigator.clipboard.writeText(value)
      showNotice(`${label} copied to clipboard.`)
    } catch {
      showNotice(`Could not copy ${label.toLowerCase()}.`, 'error')
    }
  }

  const switchRow = (title, detail, checked, onClick, disabled = false) => (
    <div className="settings-switch-row" key={title}>
      <span><strong>{title}</strong><small>{detail}</small></span>
      <button type="button" role="switch" aria-checked={checked} disabled={disabled} className={`wf-switch ${checked ? 'on' : ''}`} onClick={onClick}><i /></button>
    </div>
  )

  const savedProfile = organization || defaultProfile
  const profileIsDirty = isAuthenticated && (
    profile.name !== (savedProfile.name || '') ||
    profile.slug !== (savedProfile.slug || '') ||
    profile.timezone !== (savedProfile.timezone || 'UTC') ||
    profile.language !== (savedProfile.language || 'English')
  )
  const profileStatus = profileLoading ? 'Loading' : !isAuthenticated ? 'Demo' : !canManageWorkspace ? 'Read-only' : profileIsDirty ? 'Unsaved changes' : 'Synced'
  const profileStatusTone = profileLoading ? 'pending' : !isAuthenticated ? 'sample' : !canManageWorkspace || profileIsDirty ? 'warning' : 'active'

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <NoticeBanner tone={noticeTone} message={notice} onDismiss={() => setNotice('')} />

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
                <StatusPill status={profileStatusTone} label={profileStatus} />
              </div>
              <form onSubmit={saveProfile} style={{ display: 'grid', gap: 14, maxWidth: 560 }}>
                <div className="wf-field"><span>Workspace name</span><input required minLength="2" className="wf-input" value={profile.name} disabled={profileLoading || (isAuthenticated && !canManageWorkspace)} onChange={e => setProfile({ ...profile, name: e.target.value })} /></div>
                <div className="wf-field">
                  <span>Workspace URL slug</span>
                  <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--color-border)', borderRadius: 10, overflow: 'hidden', background: 'var(--color-bg)' }}>
                    <span style={{ padding: '0 12px', fontSize: 13, color: 'var(--color-muted)' }}>workforce.ai/</span>
                    <input required minLength="2" className="wf-input" style={{ border: 0, borderRadius: 0 }} value={profile.slug} disabled={profileLoading || (isAuthenticated && !canManageWorkspace)} onChange={e => setProfile({ ...profile, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })} />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="wf-field"><span>Time zone</span><select className="wf-select" value={profile.timezone} disabled={profileLoading || (isAuthenticated && !canManageWorkspace)} onChange={e => setProfile({ ...profile, timezone: e.target.value })}>{Array.from(new Set([profile.timezone, ...timezones])).filter(Boolean).map(zone => <option key={zone}>{zone}</option>)}</select></div>
                  <div className="wf-field"><span>Language</span><select className="wf-select" value={profile.language} disabled={profileLoading || (isAuthenticated && !canManageWorkspace)} onChange={e => setProfile({ ...profile, language: e.target.value })}><option>English</option><option>Spanish</option><option>French</option><option>Hindi</option></select></div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 6 }}>
                  <button type="submit" className="btn btn-primary" disabled={savingProfile || profileLoading || (isAuthenticated && !canManageWorkspace)}><Check size={15} /> {savingProfile ? 'Saving...' : isAuthenticated ? 'Save changes' : 'Save demo profile'}</button>
                </div>
              </form>
            </>
          )}

          {section === 'Preferences' && (
            <>
              <div><h2>Preferences</h2><p>Control stored workspace notification preferences and display density.</p></div>
              {loadingSettings
                ? <p style={{ color: 'var(--color-muted)', fontSize: 13 }}>Loading preferences...</p>
                : <div>
                  {switchRow('Email activity summary', 'Workspace preference for activity digest notifications.', preferences.emailSummary, () => toggleSetting('preferences', 'emailSummary'), savingSetting || (isAuthenticated && !canManageWorkspace))}
                  {switchRow('Execution alerts', 'Workspace preference for workflow failure/review notifications.', preferences.executionAlerts, () => toggleSetting('preferences', 'executionAlerts'), savingSetting || (isAuthenticated && !canManageWorkspace))}
                  {switchRow('Weekly usage report', 'Workspace preference for recurring usage summaries.', preferences.weeklyReport, () => toggleSetting('preferences', 'weeklyReport'), savingSetting || (isAuthenticated && !canManageWorkspace))}
                  {switchRow('Compact tables', 'Show more rows in execution and member lists.', preferences.compactTables, () => toggleSetting('preferences', 'compactTables'), savingSetting || (isAuthenticated && !canManageWorkspace))}
                </div>}
              {isAuthenticated && !canManageWorkspace && <p style={{ fontSize: 12.5, color: 'var(--color-muted)' }}>Only workspace Owners and Admins can change shared preferences.</p>}
            </>
          )}

          {section === 'Security' && (
            <>
              <div><h2>Security preferences</h2><p>Review saved access preference flags for this workspace.</p></div>
              {loadingSettings
                ? <p style={{ color: 'var(--color-muted)', fontSize: 13 }}>Loading security preferences...</p>
                : <div>
                  {switchRow('MFA policy preference', 'Stored preference only; an identity provider must enforce multi-factor authentication.', security.requireMfa, () => toggleSetting('security', 'requireMfa'), savingSetting || (isAuthenticated && !canManageWorkspace))}
                  {switchRow('New sign-in alert preference', 'Stored preference only; sign-in alert delivery is not configured.', security.sessionAlerts, () => toggleSetting('security', 'sessionAlerts'), savingSetting || (isAuthenticated && !canManageWorkspace))}
                  {switchRow('Restrict invitations to admins', 'Stored preference only; invitation APIs already enforce Owner/Admin access.', security.restrictInvites, () => toggleSetting('security', 'restrictInvites'), savingSetting || (isAuthenticated && !canManageWorkspace))}
                </div>}
              <div className="wf-notice info" style={{ marginBottom: 0 }}><ShieldCheck size={15} /><span>These values are saved through agent-api but do not independently change sign-in enforcement or notification delivery.</span></div>
            </>
          )}

          {section === 'API & access' && (
            <>
              <div><h2>API & Access</h2><p>Manage the workspace API endpoint and server-issued API keys.</p></div>
              <div style={{ padding: 16, borderRadius: 14, background: 'var(--color-bg)', border: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                <div>
                  <strong style={{ display: 'block', fontSize: 13.5 }}>Workspace API Endpoint</strong>
                  <code style={{ fontSize: 12.5, color: 'var(--color-primary)' }}>{API_BASE_URL}</code>
                </div>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => copyText(API_BASE_URL, 'API endpoint')}><Copy size={14} /> Copy</button>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <div><strong>API Keys</strong><small style={{ display: 'block', color: 'var(--color-muted)', marginTop: 3 }}>Secrets are shown once and stored as hashes.</small></div>
                <form onSubmit={handleCreateApiKey} style={{ display: 'flex', gap: 8 }}>
                  <input required minLength="2" className="wf-input" style={{ minHeight: 34, width: 200, fontSize: 13 }} value={newKeyName} onChange={e => setNewKeyName(e.target.value)} placeholder="Key label (e.g. Prod)" />
                  <button type="submit" className="btn btn-primary btn-sm" disabled={!newKeyName.trim() || savingKey || loadingKeys || (isAuthenticated && !canManageWorkspace)}><Plus size={14} /> {savingKey ? 'Creating...' : 'Create Key'}</button>
                </form>
              </div>
              {!isAuthenticated && <p style={{ fontSize: 12.5, color: 'var(--color-muted)' }}>Sign in as an Owner or Admin to create and revoke workspace keys.</p>}
              {createdSecret && (
                <div className="wf-notice success" style={{ marginBottom: 0, flexWrap: 'wrap' }}>
                  <span style={{ flex: 1, overflowWrap: 'anywhere' }}><strong>Copy this key now; it will not be shown again:</strong> <code>{createdSecret}</code></span>
                  <button type="button" className="btn btn-secondary btn-xs" onClick={() => copyText(createdSecret, 'API key')}><Copy size={13} /> Copy</button>
                  <button type="button" className="icon-btn sm" onClick={() => setCreatedSecret('')} aria-label="Dismiss API key"><X size={14} /></button>
                </div>
              )}
              {loadingKeys
                ? <p style={{ color: 'var(--color-muted)', fontSize: 13 }}>Loading API keys...</p>
                : apiKeys.length > 0
                  ? <div style={{ display: 'grid', gap: 8 }}>
                    {apiKeys.map(key => (
                      <div key={key.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', borderRadius: 12, background: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
                        <div>
                          <strong style={{ display: 'block', fontSize: 13.5 }}>{key.name}</strong>
                          <code style={{ fontSize: 12, color: 'var(--color-muted)' }}>{key.key_prefix}••••••••</code>
                          <small style={{ display: 'block', color: 'var(--color-muted)', marginTop: 3 }}>{key.last_used_at ? `Last used ${new Date(key.last_used_at).toLocaleString()}` : 'Never used'}</small>
                        </div>
                        <button type="button" className="btn btn-danger btn-xs" disabled={revokingKeyId === key.id || (isAuthenticated && !canManageWorkspace)} onClick={() => handleRevokeKey(key.id)}>{revokingKeyId === key.id ? 'Revoking...' : <><Trash2 size={13} /> Revoke</>}</button>
                      </div>
                    ))}
                  </div>
                  : isAuthenticated
                    ? <EmptyState icon={ScrollText} title="No API keys" description="Create a server-issued key for workspace access." />
                    : null}
              <div className="wf-notice warning" style={{ marginBottom: 0 }}><CircleAlert size={15} /><span>Never embed secret API keys in browser code or public repositories.</span></div>
            </>
          )}
        </section>
      </div>

      <div className="wf-proto-note"><CircleAlert size={15} /><span>{isAuthenticated ? <><strong>Settings connected.</strong> Workspace profile, preferences, security flags, and API key management use agent-api.</> : <><strong>Demo settings.</strong> Workspace profile and preferences stay in this browser until you sign in.</>}</span></div>
    </div>
  )
}
