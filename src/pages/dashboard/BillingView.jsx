import React, { useEffect, useState } from 'react'
import { ArrowRight, Check, CircleAlert, FileText, ShieldCheck, Sparkles } from 'lucide-react'
import { EmptyState, Modal, NoticeBanner, StatusPill } from '../../components/ui/Primitives'
import { useAuth } from '../../context/AuthContext'
import { billingApi } from '../../lib/api'

const plans = [
  { name: 'Starter', description: 'Core workspace plan metadata.' },
  { name: 'Growth', description: 'Expanded plan metadata for growing teams.' },
  { name: 'Business', description: 'Higher-tier plan metadata for larger workspaces.' },
]

export function BillingView() {
  const { isAuthenticated, token, user, initializing } = useAuth()
  const [billing, setBilling] = useState(null)
  const [loading, setLoading] = useState(() => Boolean(token && initializing))
  const [savingPlan, setSavingPlan] = useState('')
  const [savingAction, setSavingAction] = useState('')
  const [showCancel, setShowCancel] = useState(false)
  const [notice, setNotice] = useState('')
  const [noticeTone, setNoticeTone] = useState('info')
  const canManageBilling = ['Owner', 'Admin'].includes(user?.role)

  useEffect(() => {
    if (initializing) return
    if (!isAuthenticated || !token) {
      setBilling(null)
      setLoading(false)
      return
    }

    let active = true
    setLoading(true)
    setNotice('')
    billingApi.overview(token)
      .then(data => {
        if (!active) return
        if (!data?.subscription || !data?.usage || !data?.period) {
          throw new Error('agent-api returned an invalid billing overview.')
        }
        setBilling(data)
      })
      .catch(err => {
        if (active) {
          setNoticeTone('error')
          setNotice(err.message || 'Could not load billing information.')
        }
      })
      .finally(() => { if (active) setLoading(false) })

    return () => { active = false }
  }, [initializing, isAuthenticated, token])

  const updatePlan = async plan => {
    if (!canManageBilling || !token) return
    setSavingPlan(plan)
    try {
      const subscription = await billingApi.updatePlan(plan, token)
      setBilling(current => ({ ...current, subscription }))
      setNoticeTone('success')
      setNotice(`Workspace plan metadata updated to ${plan}. No payment was processed.`)
    } catch (err) {
      setNoticeTone('error')
      setNotice(err.message || 'Could not update workspace plan.')
    } finally {
      setSavingPlan('')
    }
  }

  const changeSubscriptionStatus = async action => {
    if (!canManageBilling || !token) return
    setSavingAction(action)
    try {
      const subscription = action === 'cancel'
        ? await billingApi.cancel(token)
        : await billingApi.resume(token)
      setBilling(current => ({ ...current, subscription }))
      setShowCancel(false)
      setNoticeTone('success')
      setNotice(action === 'cancel'
        ? 'Local subscription status marked canceled. No payment provider was notified.'
        : 'Local subscription status resumed. No payment provider was notified.')
    } catch (err) {
      setNoticeTone('error')
      setNotice(err.message || `Could not ${action} the subscription status.`)
    } finally {
      setSavingAction('')
    }
  }

  const usage = billing?.usage
  const currentPlan = billing?.subscription?.plan
  const periodStart = billing?.period?.start
    ? new Date(billing.period.start).toLocaleDateString()
    : '—'
  const isCanceled = billing?.subscription?.status === 'Canceled'

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <section className="db-dark-banner">
        <div>
          <span className="eyebrow dark"><Sparkles size={13} /> Workspace Plan</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <h2>{loading ? 'Loading plan...' : currentPlan ? `${currentPlan} Plan` : 'Billing unavailable'}</h2>
            {currentPlan && <StatusPill status={isCanceled ? 'pending' : 'active'} label={billing?.subscription?.status || 'Unknown'} />}
          </div>
          <p>Current plan and usage are read from your workspace in agent-api.</p>
          <div style={{ marginTop: 14, color: '#CBD5E1', fontSize: 13 }}>
            {billing?.period ? `Usage period starts ${periodStart} (UTC)` : 'Sign in to load billing details.'}
          </div>
        </div>
        <button type="button" className="btn btn-white" onClick={() => document.getElementById('plan-compare')?.scrollIntoView({ behavior: 'smooth' })}>
          Compare Plans <ArrowRight size={15} />
        </button>
      </section>

      <NoticeBanner tone={noticeTone} message={notice} onDismiss={() => setNotice('')} />

      {isAuthenticated && billing && (
        <>
          <div className="db-kpi-grid four">
            {[
              ['Workflow runs this month', usage.workflow_runs],
              ['AI agent runs this month', usage.agent_runs],
              ['Currently active agents', usage.active_agents],
              ['Indexed knowledge chunks', usage.indexed_chunks],
            ].map(([label, amount]) => (
              <article className="db-kpi-card" key={label}>
                <div className="db-kpi-top"><span>{label}</span><span className="db-kpi-icon tone-blue"><Check size={16} /></span></div>
                <div className="db-kpi-value">{Number(amount || 0).toLocaleString()}</div>
                <div className="db-kpi-delta">{label.includes('this month') ? 'Calendar month · UTC' : 'Current workspace total'}</div>
              </article>
            ))}
          </div>

          <div className="db-overview-top">
            <section className="wf-panel db-panel-pad">
              <div className="wf-panel-head">
                <div><h3>Usage This Month</h3><p>Live counts from organization-scoped records.</p></div>
                <span className="chip">UTC calendar month</span>
              </div>
              <div style={{ display: 'grid', gap: 12 }}>
                <div className="settings-switch-row"><span><strong>Total executions</strong><small>Agent and workflow runs recorded since {periodStart}.</small></span><strong>{Number(usage.total_runs || 0).toLocaleString()}</strong></div>
                <div className="settings-switch-row"><span><strong>Knowledge sources</strong><small>Sources stored for this workspace.</small></span><strong>{Number(usage.knowledge_sources || 0).toLocaleString()}</strong></div>
              </div>
            </section>

            <section className="wf-panel db-panel-pad" style={{ display: 'grid', alignContent: 'start', gap: 12 }}>
              <div className="wf-panel-head" style={{ marginBottom: 0 }}>
                <div><h3>Payment & Invoices</h3><p>Provider-neutral billing mode</p></div>
                <StatusPill status="pending" label="Not configured" />
              </div>
              <p style={{ fontSize: 13, lineHeight: 1.55 }}>No payment processor is connected. Checkout, payment methods, renewal dates, charges, and provider invoices are unavailable.</p>
              <div className="wf-notice info" style={{ marginBottom: 0 }}><ShieldCheck size={15} /><span>Plan and subscription status below are local workspace metadata; changes do not charge or contact a billing provider.</span></div>
            </section>
          </div>

          <section className="wf-panel" style={{ overflow: 'hidden' }}>
            <div className="wf-panel-head" style={{ padding: '18px 20px', marginBottom: 0, borderBottom: '1px solid var(--color-border-subtle)' }}>
              <div><h3>Invoices</h3><p>Invoice history becomes available when a billing provider is configured.</p></div>
            </div>
            <EmptyState icon={FileText} title="No provider invoices" description="There is no payment provider connected to this workspace." />
          </section>
        </>
      )}

      {!isAuthenticated && !initializing && (
        <section className="wf-panel db-panel-pad">
          <p style={{ fontSize: 13.5 }}>Sign in to load your workspace plan and actual usage from agent-api.</p>
        </section>
      )}

      <section id="plan-compare" style={{ display: 'grid', gap: 18 }}>
        <div className="db-toolbar">
          <div><h2 style={{ fontSize: 20 }}>Workspace plan options</h2><p style={{ fontSize: 13.5 }}>Plan changes update workspace metadata only in provider-neutral mode.</p></div>
        </div>
        <div className="pricing-grid">
          {plans.map(item => (
            <article key={item.name} className={`price-card ${currentPlan === item.name ? 'popular' : ''}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3>{item.name}</h3>
                {currentPlan === item.name && <StatusPill status="active" label="Current" />}
              </div>
              <p className="price-audience">{item.description}</p>
              <div className="price-amount"><strong>Metadata</strong></div>
              <p style={{ minHeight: 44, fontSize: 12.5, lineHeight: 1.5 }}>No price or quota is applied because no billing provider is configured.</p>
              {canManageBilling ? (
                <button type="button" className={`btn ${currentPlan === item.name ? 'btn-secondary' : 'btn-primary'}`} disabled={currentPlan === item.name || !billing || savingPlan !== '' || isCanceled} onClick={() => updatePlan(item.name)}>
                  {savingPlan === item.name ? 'Saving...' : currentPlan === item.name ? 'Current plan' : `Set ${item.name} metadata`}
                </button>
              ) : (
                <button type="button" className="btn btn-secondary" disabled>Owner/Admin only</button>
              )}
            </article>
          ))}
        </div>
        {canManageBilling && billing && (
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            {isCanceled
              ? <button type="button" className="btn btn-primary" disabled={savingAction !== ''} onClick={() => changeSubscriptionStatus('resume')}>{savingAction === 'resume' ? 'Resuming...' : 'Resume local status'}</button>
              : <button type="button" className="btn btn-danger" disabled={savingAction !== ''} onClick={() => setShowCancel(true)}>{savingAction === 'cancel' ? 'Canceling...' : 'Cancel local status'}</button>}
          </div>
        )}
      </section>

      <Modal open={showCancel} onClose={() => setShowCancel(false)} title="Cancel local subscription status?" subtitle="This only updates the status stored by agent-api. It will not stop a payment or change access through a payment provider." icon={CircleAlert}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button type="button" className="btn btn-secondary" onClick={() => setShowCancel(false)}>Keep active</button>
          <button type="button" className="btn btn-danger" disabled={savingAction !== ''} onClick={() => changeSubscriptionStatus('cancel')}>{savingAction === 'cancel' ? 'Canceling...' : 'Confirm status change'}</button>
        </div>
      </Modal>

      <div className="wf-proto-note"><CircleAlert size={15} /><span><strong>Provider-neutral billing.</strong> The API stores plan and status metadata and reports actual usage; payment processing and invoice generation are not configured.</span></div>
    </div>
  )
}
