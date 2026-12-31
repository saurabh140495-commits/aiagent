import React, { useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowRight, BookOpen, Bot, CalendarDays, Check, ChevronDown, CircleAlert, CircleCheck,
  CircleHelp, Clock3, Eye, FileText, Headphones, Heart, Loader2, Mail, MapPin,
  MessageSquareText, Phone, Plug, ShieldCheck, Sparkles, Target, UsersRound, Workflow, Zap
} from 'lucide-react'
import {
  faqQuestions, featureList, integrationCatalog, plans, solutions,
  starterAgents, testimonials, useCases
} from '../data/platformData'
import { AnimatedCounter, BrandMark, PageReveal } from '../components/ui/Primitives'
import { useAuth } from '../context/AuthContext'
import { authApi } from '../lib/api'
import { HeroWorkforceVisual } from '../components/ai/HeroWorkforceVisual'
import { WorkflowDemo } from '../components/ai/WorkflowDemo'
import { AgentStatusCard } from '../components/ai/AgentStatusCard'
import { ExecutionChart } from '../components/ai/ExecutionChart'

function CardGrid({ items, showImage = false }) {
  return (
    <div className="cap-grid">
      {items.map(({ icon: Icon, title, text, tone = 'purple', path, image }, idx) => (
        <PageReveal key={title} delay={idx * 0.05}>
          <a className="cap-card" href={`#${path || '/features'}`} style={{ height: '100%' }}>
            {showImage && image && (
              <img className="cap-card-img" src={image} alt={title} loading="lazy" />
            )}
            <span className={`cap-icon tone-${tone}`}>
              <Icon size={21} />
            </span>
            <h3>{title}</h3>
            <p>{text}</p>
            <span className="cap-link">
              Learn more <ArrowRight size={14} />
            </span>
          </a>
        </PageReveal>
      ))}
    </div>
  )
}

function SubpageIntro({ eyebrow, title, description, centered = false, visual, children }) {
  return (
    <section className={`subpage-intro ${centered ? 'centered' : ''}`}>
      <div className="mkt-container">
        <div className="subpage-intro-grid">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="eyebrow">
              <Sparkles size={13} />
              {eyebrow}
            </span>
            <h1>{title}</h1>
            <p>{description}</p>
            {children}
          </motion.div>
          {!centered && visual && (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            >
              {visual}
            </motion.div>
          )}
        </div>
      </div>
    </section>
  )
}

function FilterTabs({ categories, selected, onSelect, label }) {
  return (
    <div className="wf-filter-pills" role="tablist" aria-label={label} style={{ justifyContent: 'center', marginBottom: 32 }}>
      {categories.map(category => (
        <button
          key={category}
          type="button"
          role="tab"
          aria-selected={selected === category}
          className={selected === category ? 'selected' : ''}
          onClick={() => onSelect(category)}
        >
          {category}
        </button>
      ))}
    </div>
  )
}

function PricingCards({ billing }) {
  return (
    <div className="pricing-grid">
      {plans.map((plan, idx) => (
        <PageReveal key={plan.name} delay={idx * 0.06}>
          <article className={`price-card ${plan.popular ? 'popular' : ''}`} style={{ height: '100%' }}>
            {plan.popular && <span className="popular-pill">Most Popular</span>}
            <h3>{plan.name}</h3>
            <p className="price-audience">{plan.audience}</p>
            <div className="price-amount">
              <small>CAD</small>
              <strong>${billing === 'yearly' ? Math.round(Number(plan.price) * 0.8) : plan.price}</strong>
              <span>/month</span>
            </div>
            <ul className="price-list">
              <li><Check size={16} />{plan.agents}</li>
              {plan.items.map(item => (
                <li key={item}><Check size={16} />{item}</li>
              ))}
            </ul>
            <a
              className={`btn ${plan.popular ? 'btn-primary' : 'btn-outline'}`}
              href={plan.name === 'Business' ? '#/contact' : '#/register'}
            >
              {plan.name === 'Business' ? 'Contact Sales' : 'Start Free Trial'}
              <ArrowRight size={15} />
            </a>
          </article>
        </PageReveal>
      ))}
    </div>
  )
}

export function HomePage() {
  const [billing, setBilling] = useState('monthly')

  return (
    <>
      {/* 1. Hero Section with Full-Bleed Animated AI Workforce Background */}
      <section className="hero-section hero-fullbg">
        <HeroWorkforceVisual variant="background" />
        <div className="hero-scrim" aria-hidden="true" />
        <div className="mkt-container hero-fullbg-inner">
          <motion.div
            className="hero-copy"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="eyebrow dark">
              <span className="eyebrow-dot" />
              AI-FIRST. HUMAN ALWAYS.
            </span>
            <h1 className="hero-title">
              Great work.<br />
              <span className="gradient-text">Happy teams. Better together.</span>
            </h1>
            <p className="hero-subtitle">
              One intelligent home for your people, processes, and possibilities. Create and orchestrate AI agents that handle the busywork, while your team focuses on what matters.
            </p>
            <div className="hero-actions">
              <a className="btn btn-primary btn-lg" href="#/register">
                Start Free Trial <ArrowRight size={17} />
              </a>
              <a className="btn btn-dark-outline btn-lg" href="#/dashboard">
                Explore Live Workspace
              </a>
            </div>
            <div className="hero-checks">
              <span><Check size={16} strokeWidth={2.6} /> No coding required</span>
              <span><Check size={16} strokeWidth={2.6} /> 100+ integrations</span>
              <span><Check size={16} strokeWidth={2.6} /> Deploy in minutes</span>
            </div>
            <div className="hero-metrics-bar">
              <div className="hero-metric">
                <strong><AnimatedCounter value={500} suffix="+" /></strong>
                <small>Enterprise teams</small>
              </div>
              <div className="hero-metric">
                <strong><AnimatedCounter value={1.4} decimals={1} suffix="M+" /></strong>
                <small>AI tasks orchestrated</small>
              </div>
              <div className="hero-metric">
                <strong><AnimatedCounter value={99.9} decimals={1} suffix="%" /></strong>
                <small>Platform uptime</small>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Trust Strip */}
      <section className="trust-strip" aria-label="Trusted organizations">
        <div className="mkt-container trust-inner">
          <span className="trust-label">Trusted by growing businesses across Canada</span>
          <div className="trust-logos">
            <span>RE/MAX</span>
            <span>BDO</span>
            <span>Colliers</span>
            <span>Deloitte.</span>
            <span>TELUS</span>
          </div>
        </div>
      </section>

      {/* 3. Live Agent Collaboration Preview */}
      <section className="mkt-section">
        <div className="mkt-container">
          <div className="mkt-section-head">
            <span className="eyebrow"><Bot size={13} /> Intelligent Digital Employees</span>
            <h2>Specialized agents working in real time</h2>
            <p>Each agent understands its role, uses approved company knowledge, and signals its live status as work moves through your organization.</p>
          </div>
          <div className="live-agents-grid">
            {starterAgents.map(agent => (
              <AgentStatusCard
                key={agent.name}
                agent={agent}
                onConfigure={() => { window.location.hash = '/dashboard/agents' }}
                onChat={() => { window.location.hash = '/dashboard/agents' }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Interactive 6-Step Workflow Automation Demonstration */}
      <section className="mkt-section dark">
        <div className="mkt-container">
          <div className="mkt-section-head">
            <span className="eyebrow dark"><Workflow size={13} /> Multi-Agent Orchestration</span>
            <h2>Watch a request move through your AI workforce</h2>
            <p>From inbound request to verified final delivery — see how our orchestrator routes, executes, and coordinates multiple agents automatically.</p>
          </div>
          <WorkflowDemo />
        </div>
      </section>

      {/* 5. Platform Capabilities */}
      <section className="mkt-section subtle">
        <div className="mkt-container">
          <div className="mkt-section-head">
            <span className="eyebrow"><Sparkles size={13} /> Platform Capabilities</span>
            <h2>Everything you need to scale an AI workforce</h2>
            <p>Design agents visually, connect your stack, ground answers in RAG knowledge, and monitor every execution in one unified platform.</p>
          </div>
          <CardGrid items={featureList} />
          <div style={{ textAlign: 'center', marginTop: 32 }}>
            <a className="btn btn-outline" href="#/features">
              Explore all platform features <ArrowRight size={15} />
            </a>
          </div>
        </div>
      </section>

      {/* 6. Use Cases */}
      <section className="mkt-section">
        <div className="mkt-container">
          <div className="mkt-section-head">
            <span className="eyebrow"><Zap size={13} /> Real-World Use Cases</span>
            <h2>Built for every department</h2>
            <p>Start with a single high-impact workflow and expand specialized AI employees across your company.</p>
          </div>
          <CardGrid items={useCases.slice(0, 3)} showImage />
          <div style={{ textAlign: 'center', marginTop: 32 }}>
            <a className="btn btn-secondary" href="#/use-cases">
              Browse all use cases <ArrowRight size={15} />
            </a>
          </div>
        </div>
      </section>

      {/* 7. Analytics & Productivity Split */}
      <section className="mkt-section subtle">
        <div className="mkt-container prod-split">
          <div>
            <span className="eyebrow" style={{ marginBottom: 14 }}>
              <CircleCheck size={13} /> Observability & ROI
            </span>
            <h2 style={{ fontSize: 'clamp(28px, 3.2vw, 38px)', letterSpacing: '-0.03em', marginBottom: 14 }}>
              Full visibility into every agent decision
            </h2>
            <p style={{ fontSize: 16, lineHeight: 1.65 }}>
              Measure execution volume, success rate, latency, and human-review escalation queues with live telemetry across every workflow.
            </p>
            <div className="prod-stat-grid">
              <div className="prod-stat">
                <strong><AnimatedCounter value={96.3} decimals={1} suffix="%" /></strong>
                <span>Average success rate</span>
              </div>
              <div className="prod-stat">
                <strong><AnimatedCounter value={4.8} decimals={1} suffix="s" /></strong>
                <span>Median task duration</span>
              </div>
              <div className="prod-stat">
                <strong><AnimatedCounter value={18} suffix="h" /></strong>
                <span>Saved per team / week</span>
              </div>
              <div className="prod-stat">
                <strong>24/7</strong>
                <span>Always-on coverage</span>
              </div>
            </div>
          </div>

          <div className="wf-panel db-panel-pad" style={{ boxShadow: 'var(--shadow-lg)' }}>
            <div className="wf-panel-head" style={{ marginBottom: 10 }}>
              <div>
                <h3>Workflow Execution Velocity</h3>
                <p>Live 7-day sample outcome trend</p>
              </div>
              <span className="status-pill active"><span className="dot" /> Live</span>
            </div>
            <div className="chart-legend-row" style={{ marginBottom: 8 }}>
              <span><i style={{ background: '#635BFF' }} /> Succeeded</span>
              <span><i style={{ background: '#DC2626' }} /> Failed</span>
              <span><i style={{ background: '#F59E0B' }} /> Human Review</span>
            </div>
            <ExecutionChart range="Last 7 Days" height={230} />
          </div>
        </div>
      </section>

      {/* 8. Integrations */}
      <section className="mkt-section">
        <div className="mkt-container">
          <div className="mkt-section-head">
            <span className="eyebrow"><Plug size={13} /> Connected Ecosystem</span>
            <h2>Works seamlessly with the tools you already use</h2>
            <p>Trigger workflows from incoming emails, update your CRM, search Notion docs, and post status updates to Slack.</p>
          </div>
          <div className="mkt-int-grid">
            {integrationCatalog.slice(0, 6).map(app => (
              <div className="mkt-int-tile" key={app.name}>
                <span className={`mkt-int-badge int-mark ${app.tone}`}>{app.mark}</span>
                <strong>{app.name}</strong>
                <small>{app.category}</small>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: 28 }}>
            <a className="btn btn-outline" href="#/dashboard/integrations">
              Explore integrations directory <ArrowRight size={15} />
            </a>
          </div>
        </div>
      </section>

      {/* 9. Pricing */}
      <section className="mkt-section subtle">
        <div className="mkt-container">
          <div className="mkt-section-head" style={{ marginBottom: 28 }}>
            <span className="eyebrow"><ShieldCheck size={13} /> Transparent Pricing</span>
            <h2>Plans that scale with your AI workforce</h2>
            <p>Start with a free trial and upgrade as your teams automate more workflows.</p>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 34 }}>
            <div className="wf-tabs" role="group" aria-label="Billing frequency">
              <button type="button" className={billing === 'monthly' ? 'selected' : ''} onClick={() => setBilling('monthly')}>
                Monthly
              </button>
              <button type="button" className={billing === 'yearly' ? 'selected' : ''} onClick={() => setBilling('yearly')}>
                Yearly <span style={{ color: '#16A34A', fontWeight: 700 }}>-20%</span>
              </button>
            </div>
          </div>
          <PricingCards billing={billing} />
        </div>
      </section>

      {/* 10. Customer Testimonials */}
      <section className="mkt-section">
        <div className="mkt-container">
          <div className="mkt-section-head">
            <span className="eyebrow"><Heart size={13} /> Customer Stories</span>
            <h2>Teams ship faster with Workforce AI</h2>
            <p>See why operations, sales, and support leaders choose our orchestration platform.</p>
          </div>
          <div className="testimonials-grid">
            {testimonials.map((t, idx) => (
              <PageReveal key={t.name} delay={idx * 0.06}>
                <article className="testimonial-card" style={{ height: '100%' }}>
                  <blockquote>“{t.quote}”</blockquote>
                  <div className="testimonial-author">
                    <span className="testimonial-avatar">{t.initials}</span>
                    <div>
                      <strong>{t.name}</strong>
                      <small>{t.role}</small>
                    </div>
                  </div>
                </article>
              </PageReveal>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

export function SolutionsPage() {
  return (
    <>
      <SubpageIntro
        eyebrow="Solutions"
        title="AI Solutions for Every Business Team"
        description="Deploy specialized AI agents that solve real business challenges and help your organization get more done."
        visual={
          <img
            className="solutions-hero-image"
            src="/images/solutions-workforce.png"
            alt="A team collaborating on AI-powered business workflows"
          />
        }
      >
        <div className="hero-actions">
          <a className="btn btn-primary btn-lg" href="#/register">Start Free Trial <ArrowRight size={16} /></a>
          <a className="btn btn-outline btn-lg" href="#/dashboard">Open Workspace</a>
        </div>
      </SubpageIntro>
      <section className="mkt-section">
        <div className="mkt-container">
          <div className="mkt-section-head">
            <h2>Solutions for every team</h2>
            <p>Start with a team or workflow. Customize your AI workforce as your needs grow.</p>
          </div>
          <CardGrid items={solutions} />
        </div>
      </section>
    </>
  )
}

export function ReceptionistPage() {
  const steps = [
    'Capture every inbound call or chat message',
    'Understand what each caller needs in real time',
    'Answer questions grounded in approved company information',
    'Book appointments and notify your team automatically',
  ]
  const features = [
    { icon: Clock3, title: '24/7 Availability', text: 'Give callers a helpful response after hours, on weekends, and during busy periods.', tone: 'purple' },
    { icon: MessageSquareText, title: 'Lead Capture', text: 'Collect caller details and the reason for each inquiry so your team can follow up.', tone: 'green' },
    { icon: CalendarDays, title: 'Appointment Booking', text: 'Help customers find an available time and book directly into your calendar workflow.', tone: 'blue' },
    { icon: Headphones, title: 'Call & Chat Support', text: 'Answer common questions across voice and web chat conversations consistently.', tone: 'cyan' },
    { icon: Plug, title: 'CRM Integration', text: 'Keep customer records and follow-up tasks synced with HubSpot or Salesforce.', tone: 'orange' },
  ]
  return (
    <>
      <SubpageIntro
        eyebrow="Customer Experience"
        title="AI Receptionist"
        description="Your 24/7 virtual receptionist that answers calls, captures leads, books appointments, and delivers your brand experience."
        visual={
          <div className="subpage-visual-card" style={{ padding: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <strong style={{ color: '#fff', fontSize: 15 }}>Front Desk Activity</strong>
              <span className="status-pill active"><span className="dot" /> Live</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 18 }}>
              <div style={{ padding: 16, borderRadius: 14, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
                <strong style={{ display: 'block', fontSize: 28, color: '#fff' }}>28</strong>
                <small style={{ color: '#94A3B8' }}>Calls handled today</small>
              </div>
              <div style={{ padding: 16, borderRadius: 14, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
                <strong style={{ display: 'block', fontSize: 28, color: '#34D399' }}>12</strong>
                <small style={{ color: '#94A3B8' }}>Appointments booked</small>
              </div>
            </div>
            {['Inbound call · Demo booked for Thu 2 PM', 'New lead qualified & synced to CRM', 'FAQ inquiry answered in 0.9s'].map(item => (
              <div key={item} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 10, background: 'rgba(255,255,255,0.04)', marginTop: 8, color: '#E2E8F0', fontSize: 13 }}>
                <CircleCheck size={16} color="#34D399" /> {item}
              </div>
            ))}
          </div>
        }
      >
        <div className="hero-actions">
          <a className="btn btn-primary btn-lg" href="#/register">Start Free Trial <ArrowRight size={16} /></a>
          <a className="btn btn-outline btn-lg" href="#/contact">Book a Demo</a>
        </div>
      </SubpageIntro>

      <section className="mkt-section">
        <div className="mkt-container">
          <div className="mkt-section-head">
            <h2>Everything your front desk needs</h2>
            <p>Deliver a consistent, helpful experience from the very first hello.</p>
          </div>
          <CardGrid items={features} />
        </div>
      </section>

      <section className="mkt-section subtle">
        <div className="mkt-container">
          <div className="mkt-section-head">
            <h2>How it works</h2>
            <p>A straightforward experience, configured around your business.</p>
          </div>
          <div className="workflow-showcase-box">
            <div className="ws-nodes">
              <div className="ws-node"><Headphones size={22} /><span>Incoming Call</span></div>
              <span className="ws-connector" />
              <div className="ws-node ai"><Bot size={22} /><span>AI Receptionist</span></div>
              <span className="ws-connector" />
              <div className="ws-node green"><CalendarDays size={22} /><span>Book & Notify</span></div>
            </div>
            <ol className="ws-steps">
              {steps.map((step, i) => (
                <li key={step}><span>{i + 1}</span>{step}</li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </>
  )
}

export function FeaturesPage() {
  return (
    <>
      <SubpageIntro
        eyebrow="Platform Features"
        title="Powerful Features to Build, Deploy & Scale AI Agents"
        description="Everything you need to create, automate, and manage your AI workforce in one unified platform."
        centered
      />
      <section className="mkt-section">
        <div className="mkt-container">
          <CardGrid items={featureList} />
        </div>
      </section>
      <section className="mkt-section dark">
        <div className="mkt-container">
          <div className="mkt-section-head">
            <span className="eyebrow dark"><Workflow size={13} /> End-to-End Orchestration</span>
            <h2>Visual workflow execution in action</h2>
            <p>See how agents collaborate seamlessly across tools and human approvals.</p>
          </div>
          <WorkflowDemo />
        </div>
      </section>
    </>
  )
}

export function UseCasesPage() {
  const [category, setCategory] = useState('All')
  const categories = ['All', 'Customer Service', 'HR', 'Sales', 'Finance', 'Operations']
  const filteredCases = category === 'All' ? useCases : useCases.filter(item => item.category === category)
  return (
    <>
      <SubpageIntro
        eyebrow="Use Cases"
        title="Real-World Use Cases for Canadian Businesses"
        description="See how businesses are using Workforce AI to save time, reduce costs, and grow faster."
        centered
      />
      <section className="mkt-section">
        <div className="mkt-container">
          <FilterTabs categories={categories} selected={category} onSelect={setCategory} label="Use case categories" />
          <div className="mkt-section-head" style={{ marginBottom: 32 }}>
            <h2>{category === 'All' ? 'Popular AI agent use cases' : `${category} use cases`}</h2>
            <p>{category === 'All' ? 'A few ways your team can put AI agents to work today.' : `Explore AI agents designed for ${category.toLowerCase()} workflows.`}</p>
          </div>
          <CardGrid items={filteredCases} showImage />
        </div>
      </section>
    </>
  )
}

export function PricingPage() {
  const [billing, setBilling] = useState('monthly')
  return (
    <>
      <SubpageIntro
        eyebrow="Pricing"
        title="Simple, Transparent Pricing"
        description="Choose the right plan for your business. Start with a free trial and scale as you grow."
        centered
      >
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <div className="wf-tabs" role="group" aria-label="Billing frequency">
            <button type="button" className={billing === 'monthly' ? 'selected' : ''} aria-pressed={billing === 'monthly'} onClick={() => setBilling('monthly')}>
              Monthly
            </button>
            <button type="button" className={billing === 'yearly' ? 'selected' : ''} aria-pressed={billing === 'yearly'} onClick={() => setBilling('yearly')}>
              Yearly <span style={{ color: '#16A34A', fontWeight: 700 }}>Save 20%</span>
            </button>
          </div>
        </div>
      </SubpageIntro>
      <section className="mkt-section">
        <div className="mkt-container">
          <PricingCards billing={billing} />
          <p style={{ textAlign: 'center', marginTop: 24, fontSize: 13 }}>
            All prices are in Canadian dollars and billed {billing === 'monthly' ? 'monthly' : 'annually'}.
          </p>
        </div>
      </section>
    </>
  )
}

export function ResourcesPage() {
  const [category, setCategory] = useState('All')
  const resources = [
    { icon: BookOpen, title: 'How AI Agents Are Transforming Business Operations', text: 'Practical ideas for bringing automation into everyday work.', category: 'Blog', path: '/resources', tone: 'purple', image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=700&q=80' },
    { icon: Workflow, title: 'A Complete Guide to Building AI Workflows', text: 'Learn the building blocks of a reliable AI-powered workflow.', category: 'Guides', path: '/resources', tone: 'blue', image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=700&q=80' },
    { icon: FileText, title: 'How a Canadian Business Saved Time with Workforce AI', text: 'A closer look at a customer service automation journey.', category: 'Case Studies', path: '/use-cases', tone: 'green', image: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=700&q=80' },
    { icon: Plug, title: 'Connect Your Business Tools', text: 'Learn how to connect your apps and prepare your first workflow.', category: 'Documentation', path: '/features', tone: 'orange' },
    { icon: CircleHelp, title: 'Frequently Asked Questions', text: 'Find quick answers about the platform, plans, and getting started.', category: 'FAQ', path: '/faq', tone: 'cyan' },
  ]
  const filtered = category === 'All' ? resources : resources.filter(item => item.category === category)
  const categories = ['All', 'Blog', 'Guides', 'Case Studies', 'Documentation', 'FAQ']
  return (
    <>
      <SubpageIntro
        eyebrow="Resources"
        title="Resources & Insights"
        description="Guides, best practices, case studies, and the latest on AI workforce automation."
        centered
      />
      <section className="mkt-section">
        <div className="mkt-container">
          <FilterTabs categories={categories} selected={category} onSelect={setCategory} label="Resource categories" />
          <CardGrid items={filtered} showImage />
        </div>
      </section>
    </>
  )
}

export function AboutPage() {
  const values = [
    { icon: Target, title: 'Our Mission', text: 'Empower businesses with practical, reliable AI employees.', tone: 'purple' },
    { icon: Eye, title: 'Our Vision', text: 'A future where every team can work smarter alongside AI.', tone: 'blue' },
    { icon: Heart, title: 'Our Values', text: 'Innovation, trust, customer success, and responsible AI.', tone: 'green' },
  ]
  return (
    <>
      <SubpageIntro
        eyebrow="About Us"
        title="About Workforce AI"
        description="We’re on a mission to help businesses across Canada build and scale an AI workforce."
        visual={
          <div className="subpage-visual-card">
            <img src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=850&q=85" alt="Modern glass office building" />
          </div>
        }
      />
      <section className="mkt-section">
        <div className="mkt-container">
          <div className="mkt-section-head">
            <h2>Our mission, vision, and values</h2>
            <p>We believe thoughtful automation helps people focus on their most meaningful work.</p>
          </div>
          <div className="values-grid">
            {values.map(({ icon: Icon, title, text, tone }) => (
              <article className="value-card" key={title}>
                <span className={`cap-icon tone-${tone}`}><Icon size={21} /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="mkt-section subtle">
        <div className="mkt-container">
          <div className="about-stats-row">
            <div className="about-stat"><strong>500+</strong><span>Businesses</span></div>
            <div className="about-stat"><strong>1M+</strong><span>AI Executions</span></div>
            <div className="about-stat"><strong>99.9%</strong><span>Platform Uptime</span></div>
            <div className="about-stat"><strong>Canada</strong><span>Proudly based here</span></div>
          </div>
        </div>
      </section>
    </>
  )
}

export function ContactPage() {
  const [sent, setSent] = useState(false)
  const items = [
    { icon: Mail, title: 'Email Us', text: 'sales@workforceai.ca' },
    { icon: Phone, title: 'Call Us', text: '+1 (647) 555-0199' },
    { icon: MapPin, title: 'Location', text: 'Toronto, Ontario, Canada' },
    { icon: Clock3, title: 'Business Hours', text: 'Mon – Fri, 9:00 AM – 6:00 PM (EST)' },
  ]
  return (
    <section className="mkt-section">
      <div className="mkt-container contact-grid">
        <div>
          <span className="eyebrow" style={{ marginBottom: 14 }}><Sparkles size={13} /> Contact Us</span>
          <h1 style={{ fontSize: 'clamp(32px, 4vw, 44px)', marginBottom: 12 }}>Get in Touch</h1>
          <p style={{ fontSize: 16 }}>Have questions or want a personalized demo? Our team is here to help.</p>
          <div className="contact-list">
            {items.map(({ icon: Icon, title, text }) => (
              <div className="contact-item" key={title}>
                <span className="contact-item-icon"><Icon size={18} /></span>
                <div>
                  <strong style={{ display: 'block', color: 'var(--color-heading)', fontSize: 14 }}>{title}</strong>
                  <p style={{ fontSize: 13.5 }}>{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <form className="contact-form-card" onSubmit={e => { e.preventDefault(); setSent(true) }}>
          <h2 style={{ fontSize: 22 }}>Send us a message</h2>
          {sent ? (
            <div className="wf-notice success" style={{ marginBottom: 0 }}>
              <CircleCheck size={18} />
              <span>Thanks for reaching out. Our team will be in touch soon.</span>
            </div>
          ) : (
            <>
              <div className="wf-field"><span>Full Name</span><input className="wf-input" required name="name" autoComplete="name" placeholder="Your name" /></div>
              <div className="wf-field"><span>Work Email</span><input className="wf-input" required name="email" type="email" autoComplete="email" placeholder="you@company.com" /></div>
              <div className="wf-field"><span>Company Name</span><input className="wf-input" name="company" autoComplete="organization" placeholder="Your company" /></div>
              <div className="wf-field">
                <span>Business Size</span>
                <select className="wf-select" name="size" defaultValue="">
                  <option value="" disabled>Select company size</option>
                  <option>1–10 employees</option>
                  <option>11–50 employees</option>
                  <option>51–200 employees</option>
                  <option>201+ employees</option>
                </select>
              </div>
              <div className="wf-field"><span>Message</span><textarea className="wf-textarea" required name="message" rows="4" placeholder="How can we help?" /></div>
              <button className="btn btn-primary btn-lg" type="submit">Send Message <ArrowRight size={16} /></button>
            </>
          )}
        </form>
      </div>
    </section>
  )
}

export function AccountPage({ mode }) {
  const registering = mode === 'register'
  const { register, login, isAuthenticated, user, organization } = useAuth()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [organizationName, setOrganizationName] = useState('')
  const [organizationSlug, setOrganizationSlug] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = registering
        ? await register({
            fullName: fullName.trim(),
            email: email.trim(),
            password,
            organizationName: organizationName.trim(),
            organizationSlug: organizationSlug.trim() || undefined,
          })
        : await login({ email: email.trim(), password })
      setResult(data)
      setTimeout(() => {
        window.location.hash = '/dashboard'
      }, 650)
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your details.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="mkt-section">
      <div className="mkt-container auth-grid">
        <div className="auth-promo-card">
          <div>
            <span className="wf-brand-mark"><Sparkles size={18} /></span>
            <h2>{registering ? 'Create Your Organization' : 'Welcome Back'}</h2>
            <p>
              {registering
                ? 'Launch a dedicated workspace organization and owner account backed by your live agent-api + Neon Postgres database.'
                : 'Sign in to your Workforce AI organization to manage agents, workflows, and video AI sessions.'}
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 32 }}>
            <span style={{ width: 52, height: 52, borderRadius: 14, background: 'rgba(99,91,255,0.2)', color: '#A5B4FC', display: 'grid', placeItems: 'center' }}><Bot size={26} /></span>
            <span style={{ width: 52, height: 52, borderRadius: 14, background: 'rgba(6,182,212,0.2)', color: '#67E8F9', display: 'grid', placeItems: 'center' }}><Workflow size={24} /></span>
            <span style={{ width: 52, height: 52, borderRadius: 14, background: 'rgba(22,163,74,0.2)', color: '#86EFAC', display: 'grid', placeItems: 'center' }}><Zap size={22} /></span>
          </div>
          <a href="#/solutions" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: '#C7D2FE', fontSize: 14, fontWeight: 600, marginTop: 28 }}>
            Discover Workforce AI <ArrowRight size={15} />
          </a>
        </div>

        <form className="auth-form-card" onSubmit={handleSubmit}>
          <div>
            <h1 style={{ fontSize: 28 }}>{registering ? 'Create Organization & Account' : 'Sign In'}</h1>
            <p style={{ marginTop: 4 }}>
              {registering
                ? 'Provision your workspace and Owner login in one step.'
                : 'Enter your work email and password to access your workspace.'}
            </p>
          </div>

          {error && (
            <div className="wf-notice error" role="alert" style={{ marginBottom: 0 }}>
              <CircleAlert size={18} />
              <span>{error}</span>
            </div>
          )}

          {result ? (
            <div style={{ display: 'grid', gap: 14 }}>
              <div className="wf-notice success" style={{ marginBottom: 0 }}>
                <CircleCheck size={18} />
                <span>
                  {registering
                    ? `Organization "${result.organization.name}" created! Redirecting to your workspace...`
                    : `Welcome back, ${result.user.full_name}! Redirecting to ${result.organization.name}...`}
                </span>
              </div>
              <a className="btn btn-primary btn-lg" href="#/dashboard">
                Open {result.organization.name} <ArrowRight size={16} />
              </a>
            </div>
          ) : (
            <>
              {isAuthenticated && !loading && (
                <div className="wf-notice info" style={{ marginBottom: 0 }}>
                  <CircleCheck size={17} />
                  <span>
                    Signed in as <strong>{user?.full_name}</strong> ({organization?.name}).{' '}
                    <a href="#/dashboard" style={{ color: 'var(--color-primary)', fontWeight: 600, textDecoration: 'underline' }}>
                      Go to workspace
                    </a>
                  </span>
                </div>
              )}

              {registering && (
                <div className="wf-field">
                  <span>Full Name</span>
                  <input
                    className="wf-input"
                    required
                    minLength="2"
                    autoComplete="name"
                    placeholder="Jordan Davis"
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                  />
                </div>
              )}

              <div className="wf-field">
                <span>Work Email</span>
                <input
                  className="wf-input"
                  required
                  type="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                />
              </div>

              {registering && (
                <>
                  <div className="wf-field">
                    <span>Organization Name</span>
                    <input
                      className="wf-input"
                      required
                      minLength="2"
                      autoComplete="organization"
                      placeholder="Northstar Studio"
                      value={organizationName}
                      onChange={e => setOrganizationName(e.target.value)}
                    />
                  </div>
                  <div className="wf-field">
                    <span>Workspace URL Slug <small style={{ color: 'var(--color-muted)', fontWeight: 400 }}>(optional)</small></span>
                    <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--color-border)', borderRadius: 10, overflow: 'hidden', background: 'var(--color-bg)' }}>
                      <span style={{ padding: '0 10px', fontSize: 12.5, color: 'var(--color-muted)', whiteSpace: 'nowrap' }}>workforce.ai/</span>
                      <input
                        className="wf-input"
                        style={{ border: 0, borderRadius: 0 }}
                        placeholder={organizationName ? organizationName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : 'northstar-studio'}
                        value={organizationSlug}
                        onChange={e => setOrganizationSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))}
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="wf-field">
                <span>Password</span>
                <input
                  className="wf-input"
                  required
                  type="password"
                  autoComplete={registering ? 'new-password' : 'current-password'}
                  minLength={registering ? 8 : 1}
                  placeholder={registering ? 'At least 8 characters' : 'Enter your password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
              </div>

              {!registering && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 13 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}><input type="checkbox" /> Remember me</label>
                  <a href="#/contact" style={{ color: 'var(--color-primary)', fontWeight: 500 }}>Forgot password?</a>
                </div>
              )}

              <button className="btn btn-primary btn-lg" type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 size={17} className="wf-spin" />
                    {registering ? 'Creating organization...' : 'Signing in...'}
                  </>
                ) : (
                  <>
                    {registering ? 'Create Organization' : 'Sign In'} <ArrowRight size={16} />
                  </>
                )}
              </button>

              <p style={{ textAlign: 'center', fontSize: 13.5 }}>
                {registering
                  ? <>Already have an account? <a href="#/sign-in" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>Sign in</a></>
                  : <>Don’t have an organization yet? <a href="#/register" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>Create one</a></>}
              </p>

              <p className="wf-hint" style={{ textAlign: 'center' }}>
                Connected to <code>agent-api</code> · You can also <a href="#/dashboard" style={{ textDecoration: 'underline' }}>explore the demo workspace</a>.
              </p>
            </>
          )}
        </form>
      </div>
    </section>
  )
}

export function AcceptInvitationPage() {
  const inviteToken = new URLSearchParams(window.location.hash.split('?')[1] || '').get('token') || ''
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [accepted, setAccepted] = useState(null)

  const acceptInvitation = async e => {
    e.preventDefault()
    setError('')
    if (!inviteToken) {
      setError('This invitation link is missing its invite token.')
      return
    }
    if (password !== confirmPassword) {
      setError('The passwords do not match.')
      return
    }
    setLoading(true)
    try {
      const member = await authApi.acceptInvitation({ invite_token: inviteToken, password })
      setAccepted(member)
    } catch (err) {
      setError(err.message || 'Could not accept this invitation.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="mkt-section">
      <div className="mkt-container auth-grid">
        <div className="auth-promo-card">
          <div>
            <span className="wf-brand-mark"><UsersRound size={18} /></span>
            <h2>Join your team</h2>
            <p>Set a password to activate your Workforce AI workspace account.</p>
          </div>
        </div>
        <form className="auth-form-card" onSubmit={acceptInvitation}>
          <div>
            <h1 style={{ fontSize: 28 }}>Accept Invitation</h1>
            <p style={{ marginTop: 4 }}>Choose a password for your team account.</p>
          </div>
          {error && <div className="wf-notice error" role="alert" style={{ marginBottom: 0 }}><CircleAlert size={18} /><span>{error}</span></div>}
          {accepted ? (
            <div style={{ display: 'grid', gap: 14 }}>
              <div className="wf-notice success" style={{ marginBottom: 0 }}>
                <CircleCheck size={18} />
                <span>Welcome, {accepted.full_name}. Your account is ready; sign in with {accepted.email}.</span>
              </div>
              <a className="btn btn-primary btn-lg" href="#/sign-in">Go to Sign In <ArrowRight size={16} /></a>
            </div>
          ) : (
            <>
              <div className="wf-field">
                <span>Password</span>
                <input className="wf-input" required type="password" minLength="8" autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} />
              </div>
              <div className="wf-field">
                <span>Confirm password</span>
                <input className="wf-input" required type="password" minLength="8" autoComplete="new-password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
              </div>
              <button className="btn btn-primary btn-lg" type="submit" disabled={loading || !inviteToken}>
                {loading ? 'Accepting invitation...' : 'Join Workspace'} <ArrowRight size={16} />
              </button>
            </>
          )}
        </form>
      </div>
    </section>
  )
}

export function FaqPage() {
  return (
    <>
      <SubpageIntro
        eyebrow="FAQ"
        title="Frequently Asked Questions"
        description="Find answers to common questions about Workforce AI."
        centered
      />
      <section className="mkt-section">
        <div className="mkt-container">
          <div className="faq-list">
            {faqQuestions.map(([q, a]) => (
              <details className="faq-item" key={q}>
                <summary>{q}<ChevronDown size={18} /></summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: 32, fontSize: 14.5 }}>
            Still have questions? <a href="#/contact" style={{ color: 'var(--color-primary)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 5 }}>Contact our team <ArrowRight size={14} /></a>
          </div>
        </div>
      </section>
    </>
  )
}

export function CallToAction() {
  return (
    <section className="mkt-cta-band">
      <div className="mkt-container mkt-cta-inner">
        <div className="mkt-cta-copy">
          <h2>Ready to Build Your AI Workforce?</h2>
          <p>Start automating work, saving time, and scaling faster with intelligent AI agents.</p>
        </div>
        <div className="mkt-cta-actions">
          <a className="btn btn-white btn-lg" href="#/register">Start Free Trial <ArrowRight size={16} /></a>
          <a className="btn btn-dark-outline btn-lg" href="#/contact"><CalendarDays size={16} /> Book a Demo</a>
        </div>
      </div>
    </section>
  )
}

export function SiteFooter() {
  return (
    <footer className="mkt-footer">
      <div className="mkt-container">
        <div className="mkt-footer-grid">
          <div>
            <BrandMark showSubtitle={true} href="#/" />
            <p className="mkt-footer-desc">
              The enterprise platform to build, orchestrate, and monitor intelligent AI agents alongside your team.
            </p>
          </div>
          <div className="mkt-footer-col">
            <h4>Product</h4>
            <a href="#/features">Features</a>
            <a href="#/solutions">Solutions</a>
            <a href="#/use-cases">Use Cases</a>
            <a href="#/dashboard">Workspace Preview</a>
          </div>
          <div className="mkt-footer-col">
            <h4>Solutions</h4>
            <a href="#/solutions/ai-receptionist">AI Receptionist</a>
            <a href="#/dashboard/agents">Agent Studio</a>
            <a href="#/dashboard/video-agents">Video AI Agents</a>
            <a href="#/dashboard/workflows">Workflow Builder</a>
            <a href="#/dashboard/integrations">Integrations</a>
          </div>
          <div className="mkt-footer-col">
            <h4>Resources</h4>
            <a href="#/resources">Guides & Blog</a>
            <a href="#/faq">FAQ</a>
            <a href="#/pricing">Pricing</a>
          </div>
          <div className="mkt-footer-col">
            <h4>Company</h4>
            <a href="#/about">About Us</a>
            <a href="#/contact">Contact Us</a>
            <a href="#/sign-in">Sign In</a>
            <a href="#/register">Register</a>
          </div>
        </div>
        <div className="mkt-footer-bottom">
          <span>© 2026 Workforce AI. Built for teams that want to do more with AI.</span>
          <span>Toronto, Ontario · Enterprise Agentic AI Platform</span>
        </div>
      </div>
    </footer>
  )
}

export function NotFoundPage({ title }) {
  return (
    <SubpageIntro
      eyebrow="404"
      title={title}
      description="We couldn’t find that page. Explore Workforce AI or return to the homepage."
      centered
    >
      <div className="hero-actions" style={{ justifyContent: 'center' }}>
        <a className="btn btn-primary btn-lg" href="#/">Go to Home <ArrowRight size={16} /></a>
        <a className="btn btn-outline btn-lg" href="#/solutions">Explore Solutions</a>
      </div>
    </SubpageIntro>
  )
}
