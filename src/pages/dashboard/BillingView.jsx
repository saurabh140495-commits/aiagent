import React, { useState } from 'react'
import { ArrowRight, Check, CircleAlert, CreditCard, FileText, ScrollText, ShieldCheck, Sparkles } from 'lucide-react'
import { Modal, NoticeBanner, StatusPill } from '../../components/ui/Primitives'

export function BillingView() {
  const [plan, setPlan] = useState(() => window.localStorage.getItem('workforce-ai-plan') || 'Growth')
  const [cycle, setCycle] = useState('Monthly')
  const [notice, setNotice] = useState('')
  const [showPayment, setShowPayment] = useState(false)

  const planPrices = { Starter: cycle === 'Monthly' ? 49 : 39, Growth: cycle === 'Monthly' ? 149 : 119, Business: cycle === 'Monthly' ? 399 : 319 }
  const limits = { Starter: { tasks: '10,000', agents: '3', storage: '5 GB' }, Growth: { tasks: '100,000', agents: '20', storage: '50 GB' }, Business: { tasks: '500,000', agents: 'Unlimited', storage: '500 GB' } }
  const usage = [
    { title: 'Workflow runs', amount: '72,400', limit: limits[plan].tasks, value: 72, cls: '' },
    { title: 'Active agents', amount: '18', limit: limits[plan].agents, value: plan === 'Business' ? 42 : 90, cls: 'blue' },
    { title: 'Knowledge storage', amount: '8.2 GB', limit: limits[plan].storage, value: 42, cls: 'green' },
  ]
  const invoices = [
    { id: 'INV-2025-006', date: 'Jun 01, 2025', amount: cycle === 'Monthly' ? '$149.00' : '$1,428.00', status: 'Paid' },
    { id: 'INV-2025-005', date: 'May 01, 2025', amount: '$149.00', status: 'Paid' },
    { id: 'INV-2025-004', date: 'Apr 01, 2025', amount: '$149.00', status: 'Paid' },
  ]

  const choosePlan = name => {
    setPlan(name)
    window.localStorage.setItem('workforce-ai-plan', name)
    setNotice(`${name} plan selected in this browser. No subscription or payment was changed.`)
  }

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <section className="db-dark-banner">
        <div>
          <span className="eyebrow dark"><Sparkles size={13} /> Current Workspace Plan</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <h2>{plan} Plan</h2>
            <StatusPill status="active" label="Active" />
          </div>
          <p>Everything your team needs to build, orchestrate, and scale AI agents.</p>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 14 }}>
            <strong style={{ fontSize: 38, color: '#fff', letterSpacing: '-0.03em' }}>${planPrices[plan]}</strong>
            <span style={{ color: '#94A3B8' }}>/ month · Renews Jul 01, 2025</span>
          </div>
        </div>
        <button type="button" className="btn btn-white" onClick={() => document.getElementById('plan-compare')?.scrollIntoView({ behavior: 'smooth' })}>
          Compare Plans <ArrowRight size={15} />
        </button>
      </section>

      <NoticeBanner tone="success" message={notice} onDismiss={() => setNotice('')} />

      <div className="db-overview-top">
        <section className="wf-panel db-panel-pad">
          <div className="wf-panel-head">
            <div><h3>Usage This Cycle</h3><p>Resets Jul 01, 2025</p></div>
            <span className="chip">Current Cycle</span>
          </div>
          <div style={{ display: 'grid', gap: 18 }}>
            {usage.map(u => (
              <div key={u.title}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5 }}>
                  <span style={{ color: 'var(--color-heading)', fontWeight: 500 }}>{u.title}</span>
                  <strong>{u.amount} <small style={{ color: 'var(--color-muted)', fontWeight: 400 }}>/ {u.limit}</small></strong>
                </div>
                <div className={`billing-bar ${u.cls}`}><i style={{ width: `${u.value}%` }} /></div>
                <small style={{ color: 'var(--color-muted)', fontSize: 12 }}>{u.value}% used</small>
              </div>
            ))}
          </div>
        </section>

        <section className="wf-panel db-panel-pad" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="wf-panel-head" style={{ marginBottom: 0 }}>
            <div><h3>Payment Method</h3><p>Recurring billing card</p></div>
            <button type="button" className="btn btn-secondary btn-xs" onClick={() => setShowPayment(true)}>Update</button>
          </div>
          <div style={{ padding: 20, borderRadius: 16, background: 'var(--gradient-dark)', color: '#fff', display: 'grid', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><CreditCard size={20} color="#A5B4FC" /><strong style={{ fontSize: 13, letterSpacing: '0.08em' }}>VISA</strong></div>
            <strong style={{ fontSize: 19, letterSpacing: '0.12em', fontFamily: 'var(--font-mono)' }}>•••• •••• •••• 4242</strong>
            <small style={{ color: '#94A3B8' }}>Expires 08/27 · Default payment method</small>
          </div>
        </section>
      </div>

      <section className="wf-panel" style={{ overflow: 'hidden' }}>
        <div className="wf-panel-head" style={{ padding: '18px 20px', marginBottom: 0, borderBottom: '1px solid var(--color-border-subtle)' }}>
          <div><h3>Invoices</h3><p>Download receipts and review past charges.</p></div>
        </div>
        <div className="wf-table-wrap">
          <table className="wf-table">
            <thead><tr><th>Invoice</th><th>Date</th><th>Amount</th><th>Status</th><th /></tr></thead>
            <tbody>
              {invoices.map(inv => (
                <tr key={inv.id}>
                  <td><div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><FileText size={15} color="#635BFF" /><strong>{inv.id}</strong></div></td>
                  <td>{inv.date}</td>
                  <td style={{ fontWeight: 600 }}>{inv.amount}</td>
                  <td><StatusPill status={inv.status} /></td>
                  <td><button type="button" className="btn btn-ghost btn-xs" onClick={() => setNotice(`${inv.id} is a sample invoice.`)}><ScrollText size={13} /> Download</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="plan-compare" style={{ display: 'grid', gap: 18 }}>
        <div className="db-toolbar">
          <div><h2 style={{ fontSize: 20 }}>Plans for every stage</h2><p style={{ fontSize: 13.5 }}>Choose the capacity that fits your team.</p></div>
          <div className="wf-tabs">
            <button type="button" className={cycle === 'Monthly' ? 'selected' : ''} onClick={() => setCycle('Monthly')}>Monthly</button>
            <button type="button" className={cycle === 'Annual' ? 'selected' : ''} onClick={() => setCycle('Annual')}>Annual <span style={{ color: '#16A34A', fontWeight: 700 }}>-20%</span></button>
          </div>
        </div>
        <div className="pricing-grid">
          {[
            { name: 'Starter', subtitle: 'For getting started', features: ['3 AI agents', '10,000 tasks / month', '5 GB knowledge storage', 'Core integrations'] },
            { name: 'Growth', subtitle: 'For growing teams', features: ['20 AI agents', '100,000 tasks / month', '50 GB knowledge storage', 'Advanced analytics'], recommended: true },
            { name: 'Business', subtitle: 'For teams at scale', features: ['Unlimited AI agents', '500,000 tasks / month', '500 GB knowledge storage', 'Priority support'] },
          ].map(item => (
            <article key={item.name} className={`price-card ${item.recommended ? 'popular' : ''}`}>
              {item.recommended && <span className="popular-pill">Most Popular</span>}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3>{item.name}</h3>
                {plan === item.name && <StatusPill status="active" label="Current" />}
              </div>
              <p className="price-audience">{item.subtitle}</p>
              <div className="price-amount"><strong>${planPrices[item.name]}</strong><span>/mo</span></div>
              <ul className="price-list">{item.features.map(f => <li key={f}><Check size={15} />{f}</li>)}</ul>
              <button type="button" className={`btn ${plan === item.name ? 'btn-secondary' : 'btn-primary'}`} disabled={plan === item.name} onClick={() => choosePlan(item.name)}>
                {plan === item.name ? 'Current plan' : `Choose ${item.name}`}
              </button>
            </article>
          ))}
        </div>
      </section>

      <Modal open={showPayment} onClose={() => setShowPayment(false)} title="Update payment method" subtitle="Securely update the card used for your subscription." icon={CreditCard}>
        <div style={{ display: 'grid', gap: 14 }}>
          <div className="wf-field"><span>Card number</span><input className="wf-input" placeholder="•••• •••• •••• ••••" /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="wf-field"><span>Expiry date</span><input className="wf-input" placeholder="MM / YY" /></div>
            <div className="wf-field"><span>Security code</span><input className="wf-input" placeholder="CVC" /></div>
          </div>
          <div className="wf-notice info" style={{ marginBottom: 0 }}><ShieldCheck size={15} /><span>Payment updates are simulated in this prototype.</span></div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setShowPayment(false)}>Cancel</button>
            <button type="button" className="btn btn-primary" onClick={() => { setShowPayment(false); setNotice('Payment provider setup is required before updating cards.') }}>Continue</button>
          </div>
        </div>
      </Modal>

      <div className="wf-proto-note"><CircleAlert size={15} /><span><strong>Sample billing workspace.</strong> Plan selections are persisted locally in this browser.</span></div>
    </div>
  )
}
