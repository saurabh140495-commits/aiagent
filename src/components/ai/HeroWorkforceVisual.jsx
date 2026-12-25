import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  BarChart3, Bot, Headphones, Sparkles, TrendingUp, Users, Workflow, Zap
} from 'lucide-react'
import { WaveformIndicator } from '../ui/Primitives'

const AGENT_NODES = [
  {
    id: 'hr',
    label: 'HR Agent',
    role: 'People Ops',
    icon: Users,
    color: '#4169E1',
    x: 20,
    y: 23,
    action: 'Answered benefits & PTO inquiry from Employee Handbook',
    metric: '1.4s',
  },
  {
    id: 'sales',
    label: 'Sales Agent',
    role: 'Pipeline',
    icon: TrendingUp,
    color: '#16A34A',
    x: 80,
    y: 23,
    action: 'Qualified inbound enterprise lead & updated HubSpot deal',
    metric: '2.1s',
  },
  {
    id: 'support',
    label: 'Support Agent',
    role: 'Customer Care',
    icon: Headphones,
    color: '#635BFF',
    x: 17,
    y: 56,
    action: 'Resolved billing ticket & booked follow-up appointment',
    metric: '0.9s',
  },
  {
    id: 'analytics',
    label: 'Analytics Agent',
    role: 'Insights',
    icon: BarChart3,
    color: '#06B6D4',
    x: 83,
    y: 56,
    action: 'Synthesized weekly revenue anomaly summary for Slack',
    metric: '3.2s',
  },
  {
    id: 'ops',
    label: 'Operations Agent',
    role: 'Workflows',
    icon: Workflow,
    color: '#F59E0B',
    x: 50,
    y: 78,
    action: 'Routed approved invoice INV-2048 to accounting system',
    metric: '1.8s',
  },
]

const BG_AGENT_NODES = [
  { id: 'hr', x: 56, y: 20 },
  { id: 'sales', x: 88, y: 20 },
  { id: 'support', x: 52, y: 53 },
  { id: 'analytics', x: 91, y: 53 },
  { id: 'ops', x: 72, y: 76 },
]

const HUB_POS_CARD = { x: 50, y: 47 }
const HUB_POS_BG = { x: 72, y: 46 }

export function HeroWorkforceVisual({ variant = 'card' }) {
  const isBg = variant === 'background'
  const [activeIndex, setActiveIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused) return
    const timer = setInterval(() => {
      setActiveIndex(current => (current + 1) % AGENT_NODES.length)
    }, 2800)
    return () => clearInterval(timer)
  }, [paused])

  const hubPos = isBg ? HUB_POS_BG : HUB_POS_CARD
  const positionedNodes = AGENT_NODES.map((node, i) =>
    isBg ? { ...node, x: BG_AGENT_NODES[i].x, y: BG_AGENT_NODES[i].y } : node
  )
  const activeNode = positionedNodes[activeIndex]

  return (
    <motion.div
      className={`ai-hub-stage ${isBg ? 'is-bg' : ''}`}
      initial={isBg ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
      animate={isBg ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="Interactive AI Workforce orchestration visualization"
    >
      {/* Subtle drifting grid & central glow */}
      <div className="ai-hub-grid" aria-hidden="true" />
      <div
        className="ai-hub-glow"
        style={isBg ? { left: `${hubPos.x}%`, top: `${hubPos.y}%`, width: 460, height: 460 } : undefined}
        aria-hidden="true"
      />
      <div
        className="ai-hub-ring r1"
        style={isBg ? { left: `${hubPos.x}%`, top: `${hubPos.y}%`, width: 280, height: 280 } : undefined}
        aria-hidden="true"
      />
      <div
        className="ai-hub-ring r2"
        style={isBg ? { left: `${hubPos.x}%`, top: `${hubPos.y}%`, width: 490, height: 490 } : undefined}
        aria-hidden="true"
      />

      {/* Top status bar */}
      <div className="ai-hub-topbar">
        <span className="ai-hub-live-pill">
          <span className="dot" />
          Orchestrator Active
        </span>
        <span className="ai-hub-live-pill" style={{ gap: 8 }}>
          <WaveformIndicator color="#818CF8" />
          5 Agents Online
        </span>
      </div>

      {/* Animated SVG connection lines + glowing traveling particles */}
      <svg className="ai-hub-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <filter id="wf-particle-glow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="1.1" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {positionedNodes.map((node, index) => {
          const isActive = index === activeIndex
          const cx = (hubPos.x + node.x) / 2
          const cy = (hubPos.y + node.y) / 2 - (node.y < 50 ? 4 : -4)
          const pathD = `M ${hubPos.x} ${hubPos.y} Q ${cx} ${cy} ${node.x} ${node.y}`
          return (
            <g key={node.id}>
              <path
                d={pathD}
                fill="none"
                stroke={isActive ? node.color : 'rgba(148,163,184,0.22)'}
                strokeWidth={isActive ? 0.55 : 0.28}
                strokeDasharray={isActive ? '1.8 1.4' : 'none'}
                style={isActive ? { animation: 'wf-dash-flow-fast 1.2s linear infinite' } : undefined}
              />
              {isActive && (
                <>
                  <circle r="1.1" fill="#fff" filter="url(#wf-particle-glow)">
                    <animateMotion dur="1.6s" repeatCount="indefinite" path={pathD} />
                  </circle>
                  <circle r="0.85" fill={node.color} filter="url(#wf-particle-glow)">
                    <animateMotion dur="1.6s" begin="0.8s" repeatCount="indefinite" path={pathD} />
                  </circle>
                </>
              )}
            </g>
          )
        })}

        {/* Ambient wide network filaments in full-background mode */}
        {isBg && (
          <>
            <path d="M 6 32 Q 30 16 56 20" fill="none" stroke="rgba(99,91,255,0.16)" strokeWidth="0.2" strokeDasharray="1.4 2" />
            <path d="M 10 74 Q 32 66 52 53" fill="none" stroke="rgba(6,182,212,0.14)" strokeWidth="0.2" strokeDasharray="1.4 2" />
            <path d="M 56 20 Q 72 10 88 20" fill="none" stroke="rgba(99,91,255,0.2)" strokeWidth="0.22" strokeDasharray="1.5 1.8" />
            <path d="M 52 53 Q 62 69 72 76" fill="none" stroke="rgba(6,182,212,0.2)" strokeWidth="0.22" strokeDasharray="1.5 1.8" />
            <path d="M 91 53 Q 82 69 72 76" fill="none" stroke="rgba(22,163,74,0.2)" strokeWidth="0.22" strokeDasharray="1.5 1.8" />
          </>
        )}

        {/* Cross-agent collaboration lines for boxed card mode */}
        {!isBg && (
          <>
            <path d="M 20 23 Q 50 12 80 23" fill="none" stroke="rgba(99,91,255,0.18)" strokeWidth="0.25" strokeDasharray="1.5 1.8" />
            <path d="M 17 56 Q 32 70 50 78" fill="none" stroke="rgba(6,182,212,0.18)" strokeWidth="0.25" strokeDasharray="1.5 1.8" />
            <path d="M 83 56 Q 68 70 50 78" fill="none" stroke="rgba(22,163,74,0.18)" strokeWidth="0.25" strokeDasharray="1.5 1.8" />
          </>
        )}
      </svg>

      {/* Central Orchestration Hub */}
      <motion.div
        className="ai-hub-core"
        style={isBg ? { left: `${hubPos.x}%`, top: `${hubPos.y}%` } : undefined}
        animate={{ scale: [1, 1.03, 1] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Sparkles size={26} />
        <strong>AI Hub</strong>
        <small>Orchestrator</small>
      </motion.div>

      {/* Orbiting Agent Nodes */}
      {positionedNodes.map((node, index) => {
        const Icon = node.icon
        const isActive = index === activeIndex
        return (
          <motion.button
            key={node.id}
            type="button"
            className={`ai-agent-node ${isActive ? 'active' : ''}`}
            style={{
              left: `${node.x}%`,
              top: `${node.y}%`,
              '--node-color': node.color,
            }}
            onClick={() => setActiveIndex(index)}
            onMouseEnter={() => setActiveIndex(index)}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{
              opacity: 1,
              scale: isActive ? 1.05 : 1,
              y: isActive ? -2 : 0,
            }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="ai-agent-node-icon">
              <Icon size={15} />
            </span>
            <span className="ai-agent-node-text">
              <strong>{node.label}</strong>
              <small>
                <span
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    background: isActive ? '#22C55E' : '#64748B',
                    display: 'inline-block',
                  }}
                />
                {isActive ? 'Processing' : node.role}
              </small>
            </span>
          </motion.button>
        )
      })}

      {/* Live Request Stream Footer */}
      <div className="ai-hub-stream">
        <span className="ai-hub-stream-badge">
          <Zap size={16} />
        </span>
        <div className="ai-hub-stream-copy">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeNode.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
            >
              <strong>{activeNode.label} · Task Executed</strong>
              <small>{activeNode.action}</small>
            </motion.div>
          </AnimatePresence>
        </div>
        <span className="ai-hub-stream-metric">{activeNode.metric}</span>
      </div>
    </motion.div>
  )
}
