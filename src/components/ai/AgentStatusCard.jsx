import React from 'react'
import { motion } from 'framer-motion'
import { Bot, MessageSquareText, Settings2 } from 'lucide-react'
import { StatusPill, WaveformIndicator } from '../ui/Primitives'

export function AgentStatusCard({
  agent,
  onConfigure,
  onChat,
  onToggle,
  compact = false,
}) {
  const Icon = agent.icon || Bot
  const tone = agent.color || 'violet'
  const statusKey = (agent.state || agent.status || 'waiting').toLowerCase()
  const isRunning = agent.status === 'Active' && (statusKey === 'running' || statusKey === 'active')
  const pillStatus = statusKey === 'completed' ? 'completed' : isRunning ? 'running' : agent.status === 'Active' ? 'active' : 'waiting'
  const pillLabel = agent.status === 'Paused' ? 'Waiting' : statusKey === 'completed' ? 'Completed' : isRunning ? 'Running' : 'Active'

  return (
    <motion.article
      className={`wf-agent-card ${tone}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      layout
    >
      <div className="wf-agent-card-bar" />
      <div className="wf-agent-card-body">
        <div className="wf-agent-head">
          <div className={`wf-agent-avatar-ring tone-${tone} ${isRunning ? 'running' : ''}`}>
            <Icon size={20} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {isRunning && <WaveformIndicator color="#635BFF" />}
            <StatusPill status={pillStatus} label={pillLabel} />
          </div>
        </div>

        <h3>{agent.name}</h3>
        <p>{agent.instructions || `A ${agent.role.toLowerCase()} agent ready to be configured and deployed across workflows.`}</p>

        <div className="wf-agent-meta">
          <span>{agent.runs || '0'} runs · {agent.updated || 'Just now'}</span>
          {agent.model && <code style={{ fontSize: 11, color: '#64748B' }}>{agent.model}</code>}
        </div>
      </div>

      {!compact && (
        <div className="wf-agent-footer">
          <span className="chip">{agent.role}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {onToggle && (
              <button
                type="button"
                className="btn btn-ghost btn-xs"
                onClick={() => onToggle(agent.name)}
              >
                {agent.status === 'Active' ? 'Pause' : 'Resume'}
              </button>
            )}
            {onConfigure && (
              <button
                type="button"
                className="btn btn-secondary btn-xs"
                onClick={() => onConfigure(agent)}
              >
                <Settings2 size={13} />
                Configure
              </button>
            )}
            {onChat && (
              <button
                type="button"
                className="btn btn-primary btn-xs"
                disabled={agent.status !== 'Active'}
                onClick={() => onChat(agent)}
              >
                <MessageSquareText size={13} />
                Chat
              </button>
            )}
          </div>
        </div>
      )}
    </motion.article>
  )
}
