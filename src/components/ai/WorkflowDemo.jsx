import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Bot, Check, MessageSquareText, Pause, Play, RotateCcw, Send, Sparkles, Users, Workflow
} from 'lucide-react'

const WORKFLOW_STEPS = [
  {
    id: 1,
    title: 'Request Submitted',
    short: 'User sends task',
    icon: MessageSquareText,
    agent: 'Inbound Channel',
    latency: '0.12s',
    tokens: '—',
    status: 'Received',
    detail: 'A customer writes in chat: "Can you reschedule my Thursday demo and send me our updated onboarding checklist?"',
  },
  {
    id: 2,
    title: 'Orchestrator Receives',
    short: 'Intent parsed',
    icon: Sparkles,
    agent: 'AI Orchestrator',
    latency: '0.28s',
    tokens: '142',
    status: 'Classifying',
    detail: 'Central hub identifies two sub-tasks: calendar rescheduling (Support) and document retrieval (Knowledge Base RAG).',
  },
  {
    id: 3,
    title: 'Assigned to Agent',
    short: 'Smart routing',
    icon: Bot,
    agent: 'AI Receptionist',
    latency: '0.35s',
    tokens: '198',
    status: 'Routed',
    detail: 'Task is routed to AI Receptionist with permissions for Google Calendar, CRM deal notes, and approved HR/Onboarding docs.',
  },
  {
    id: 4,
    title: 'Agent Executes Task',
    short: 'Tools invoked',
    icon: Workflow,
    agent: 'AI Receptionist',
    latency: '1.14s',
    tokens: '426',
    status: 'Executing',
    detail: 'Checks calendar availability, reserves Friday 10:30 AM slot, updates the HubSpot record, and generates a confirmation draft.',
  },
  {
    id: 5,
    title: 'Agents Collaborate',
    short: 'Cross-agent handoff',
    icon: Users,
    agent: 'Support + Sales + Ops',
    latency: '1.68s',
    tokens: '612',
    status: 'Collaborating',
    detail: 'Knowledge Agent attaches the latest onboarding PDF, and Sales Agent receives an instant Slack notification with updated meeting context.',
  },
  {
    id: 6,
    title: 'Result Delivered',
    short: 'Audit logged',
    icon: Send,
    agent: 'Delivery & Logs',
    latency: '2.04s',
    tokens: '704',
    status: 'Completed',
    detail: 'Customer receives confirmation, calendar invite, and checklist in 2.04s. Full execution trace is logged for analytics and review.',
  },
]

export function WorkflowDemo() {
  const [stepIndex, setStepIndex] = useState(0)
  const [playing, setPlaying] = useState(true)

  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => {
      setStepIndex(current => (current + 1) % WORKFLOW_STEPS.length)
    }, 2600)
    return () => clearInterval(timer)
  }, [playing])

  const current = WORKFLOW_STEPS[stepIndex]
  const pct = ((stepIndex + 1) / WORKFLOW_STEPS.length) * 100

  return (
    <div className="wf-demo-card">
      <div className="wf-demo-controls">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="eyebrow dark">
            <span className="eyebrow-dot" />
            Live Orchestration Trace
          </span>
          <span style={{ fontSize: 13, color: '#94A3B8' }}>
            Step {stepIndex + 1} of {WORKFLOW_STEPS.length}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className="btn btn-dark-outline btn-sm"
            onClick={() => setPlaying(v => !v)}
          >
            {playing ? <Pause size={14} /> : <Play size={14} />}
            {playing ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            className="btn btn-dark-outline btn-sm"
            onClick={() => { setStepIndex(0); setPlaying(true) }}
            aria-label="Replay workflow"
          >
            <RotateCcw size={14} />
            Replay
          </button>
        </div>
      </div>

      <div className="wf-demo-steps-grid" role="tablist" aria-label="Workflow steps">
        {WORKFLOW_STEPS.map((step, index) => {
          const Icon = step.icon
          const state = index < stepIndex ? 'done' : index === stepIndex ? 'active' : ''
          return (
            <button
              key={step.id}
              type="button"
              role="tab"
              aria-selected={index === stepIndex}
              className={`wf-demo-step ${state}`}
              onClick={() => { setStepIndex(index); setPlaying(false) }}
            >
              <span className="wf-demo-step-num">
                {index < stepIndex ? <Check size={14} /> : <Icon size={14} />}
              </span>
              <strong>{step.id}. {step.title}</strong>
              <small>{step.short}</small>
            </button>
          )
        })}
      </div>

      <div className="wf-demo-progress-track" aria-hidden="true">
        <div className="wf-demo-progress-fill" style={{ width: `${pct}%` }} />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          className="wf-demo-trace"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.24 }}
        >
          <div className="wf-demo-terminal">
            <div className="wf-demo-terminal-head">
              <span>run_id: wf-demo-0{current.id}</span>
              <span style={{ color: '#34D399' }}>● {current.status.toUpperCase()}</span>
            </div>
            <h4>{current.title}</h4>
            <p>{current.detail}</p>
          </div>

          <div className="wf-demo-meta">
            <div>
              <small>Active Handler</small>
              <strong>{current.agent}</strong>
            </div>
            <div>
              <small>Elapsed Time</small>
              <strong style={{ color: '#34D399' }}>{current.latency}</strong>
            </div>
            <div>
              <small>Model Tokens</small>
              <strong>{current.tokens}</strong>
            </div>
            <div>
              <small>Guardrail Status</small>
              <strong style={{ color: '#A5B4FC' }}>Verified</strong>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
