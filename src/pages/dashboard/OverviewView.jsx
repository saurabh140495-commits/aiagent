import React, { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Activity, ArrowRight, BarChart3, Bot, BriefcaseBusiness,
  CircleAlert, CircleCheck, Clock3, Plus, Workflow
} from 'lucide-react'
import { AnimatedCounter, Sparkline, StatusPill } from '../../components/ui/Primitives'
import { ExecutionChart } from '../../components/ai/ExecutionChart'

const TOP_WORKFLOWS = [
  ['Invoice Processing Automation', '98.6%', '432', 'purple'],
  ['Employee Onboarding Flow', '97.1%', '278', 'green'],
  ['Contract Analysis Workflow', '94.3%', '193', 'blue'],
  ['Customer Support Agent', '99.2%', '168', 'cyan'],
  ['Refund Processing', '95.0%', '145', 'orange'],
]

const REVIEW_QUEUE = [
  ['12', 'Employee Onboarding Flow', 'Submitted 15m ago', 'orange'],
  ['8', 'Contract Analysis', 'Submitted 32m ago', 'purple'],
  ['5', 'Purchase Approval Flow', 'Submitted 1h ago', 'blue'],
  ['3', 'Vendor Verification', 'Submitted 2h ago', 'cyan'],
]

const RECENT_ACTIVITY = [
  { icon: CircleCheck, tone: 'green', title: 'Invoice Processing Automation', detail: 'Executed successfully', time: '2m ago' },
  { icon: Clock3, tone: 'orange', title: 'Employee Onboarding Flow', detail: 'Waiting for human review', time: '15m ago' },
  { icon: Bot, tone: 'purple', title: 'Customer Support Agent', detail: 'Executed successfully', time: '1h ago' },
  { icon: CircleAlert, tone: 'red', title: 'Contract Analysis Workflow', detail: 'Execution failed', time: '2h ago' },
  { icon: CircleCheck, tone: 'green', title: 'Refund Processing', detail: 'Executed successfully', time: '3h ago' },
]

export function OverviewView({ agents, onToggleAgent, onNavigate, onCreateAgent, onNotice }) {
  const [chartRange, setChartRange] = useState('Last 7 Days')
  const [showAgentList, setShowAgentList] = useState(false)
  const activeCount = agents.filter(a => a.status === 'Active').length

  const kpis = [
    { label: 'Active AI Agents', icon: Bot, tone: 'purple', color: '#635BFF', value: activeCount + 16, delta: '↗ 8%', sub: 'vs yesterday', path: 'M2 26 C20 21 24 11 41 17 S65 22 82 13 S107 7 120 12 S141 5 158 9' },
    { label: 'Total Executions', icon: Activity, tone: 'blue', color: '#4169E1', value: 1420, delta: '↗ 18%', sub: 'vs yesterday', path: 'M2 25 C18 29 23 14 40 19 S63 21 79 15 S96 26 112 11 S140 15 158 5' },
    { label: 'Monthly Usage', icon: BarChart3, tone: 'green', color: '#16A34A', value: 72, suffix: '%', delta: '72K', sub: 'of 100K tasks', path: 'M2 23 C16 15 28 23 42 15 S62 19 78 10 S100 14 117 9 S140 13 158 2' },
    { label: 'AI Costs', icon: BriefcaseBusiness, tone: 'orange', color: '#F59E0B', value: 284.6, prefix: '$', decimals: 2, delta: '↘ 6%', sub: 'vs last month', path: 'M2 12 C15 7 28 15 41 18 S61 12 77 23 S100 13 116 16 S138 18 158 9' },
    { label: 'Success Rate', icon: CircleCheck, tone: 'cyan', color: '#06B6D4', value: 96.3, suffix: '%', decimals: 1, delta: '↗ 2.4%', sub: 'vs yesterday', path: 'M2 22 C16 18 26 25 39 14 S59 20 75 13 S98 17 113 8 S140 15 158 6' },
  ]

  return (
    <>
      <section className="db-kpi-grid" aria-label="Workspace metrics">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon
          return (
            <motion.article
              key={kpi.label}
              className="db-kpi-card"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
            >
              <div className="db-kpi-top">
                <span>{kpi.label}</span>
                <span className={`db-kpi-icon tone-${kpi.tone}`}><Icon size={16} /></span>
              </div>
              <div className="db-kpi-value">
                <AnimatedCounter
                  value={kpi.value}
                  prefix={kpi.prefix || ''}
                  suffix={kpi.suffix || ''}
                  decimals={kpi.decimals || 0}
                />
              </div>
              <div className="db-kpi-delta">
                <span className="pos">{kpi.delta}</span> {kpi.sub}
              </div>
              <Sparkline color={kpi.color} path={kpi.path} />
            </motion.article>
          )
        })}
      </section>

      <div className="db-overview-top">
        <section className="wf-panel db-panel-pad">
          <div className="wf-panel-head">
            <div>
              <h2>Workflow Execution Overview</h2>
              <div className="chart-legend-row">
                <span><i style={{ background: '#635BFF' }} />Successful</span>
                <span><i style={{ background: '#DC2626' }} />Failed</span>
                <span><i style={{ background: '#F59E0B' }} />Human Review</span>
              </div>
            </div>
            <select
              className="wf-select"
              style={{ width: 'auto', minHeight: 34, padding: '4px 10px', fontSize: 12.5 }}
              aria-label="Chart time period"
              value={chartRange}
              onChange={e => setChartRange(e.target.value)}
            >
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
              <option>Last 90 Days</option>
            </select>
          </div>
          <ExecutionChart range={chartRange} height={240} />
        </section>

        <section className="wf-panel db-panel-pad">
          <div className="wf-panel-head">
            <div>
              <h2>Recent Activity</h2>
              <p>Latest automated events</p>
            </div>
            <button type="button" className="btn btn-secondary btn-xs" onClick={() => onNavigate('executions')}>
              View All
            </button>
          </div>
          <div className="db-activity-list">
            {RECENT_ACTIVITY.map(item => {
              const Icon = item.icon
              return (
                <div className="db-activity-row" key={item.title}>
                  <span className={`db-activity-icon tone-${item.tone}`}><Icon size={15} /></span>
                  <div className="db-activity-copy">
                    <strong>{item.title}</strong>
                    <small>{item.detail}</small>
                  </div>
                  <time>{item.time}</time>
                </div>
              )
            })}
          </div>
        </section>
      </div>

      <div className="db-overview-bottom">
        <section className="wf-panel db-panel-pad">
          <div className="wf-panel-head">
            <h2>Top Performing Workflows</h2>
            <button type="button" className="btn btn-secondary btn-xs" onClick={() => onNavigate('workflows')}>
              View All
            </button>
          </div>
          <div className="wf-table-wrap">
            <table className="wf-table" style={{ minWidth: 0 }}>
              <thead>
                <tr>
                  <th>Workflow</th>
                  <th>Success</th>
                  <th>Runs</th>
                </tr>
              </thead>
              <tbody>
                {TOP_WORKFLOWS.map(([name, rate, runs, tone]) => (
                  <tr key={name}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span className={`db-kpi-icon tone-${tone}`} style={{ width: 28, height: 28 }}>
                          <Workflow size={14} />
                        </span>
                        <strong style={{ color: 'var(--color-heading)', fontSize: 13 }}>{name}</strong>
                      </div>
                    </td>
                    <td style={{ fontWeight: 600, color: 'var(--color-success-text)' }}>{rate}</td>
                    <td style={{ fontVariantNumeric: 'tabular-nums' }}>{runs}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="wf-panel db-panel-pad">
          <div className="wf-panel-head">
            <h2>Human Review Queue</h2>
            <button type="button" className="btn btn-secondary btn-xs" onClick={() => onNavigate('tasks')}>
              View All
            </button>
          </div>
          <div className="db-review-list">
            {REVIEW_QUEUE.map(([count, title, time, tone]) => (
              <div className="db-review-row" key={title}>
                <span className={`db-review-count tone-${tone}`}>{count}</span>
                <div>
                  <strong>{title}</strong>
                  <small>{time}</small>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="wf-panel db-panel-pad">
          <div className="wf-panel-head">
            <h2>AI Agent Status</h2>
            <button type="button" className="btn btn-ghost btn-xs" onClick={() => setShowAgentList(v => !v)}>
              {showAgentList ? 'Hide list' : 'Quick toggle'} <ArrowRight size={13} />
            </button>
          </div>
          <div className="db-donut-layout">
            <div className="db-donut">
              <div className="db-donut-inner">
                <strong>{agents.length + 15}</strong>
                <span>Total Agents</span>
              </div>
            </div>
            <div className="db-donut-legend">
              <span><i style={{ background: '#16A34A' }} />Active<b>{activeCount + 10}</b></span>
              <span><i style={{ background: '#4169E1' }} />Idle<b>{Math.max(0, agents.length + 15 - activeCount - 12)}</b></span>
              <span><i style={{ background: '#F59E0B' }} />In Review<b>1</b></span>
              <span><i style={{ background: '#DC2626' }} />Error<b>1</b></span>
            </div>
          </div>

          {showAgentList ? (
            <div style={{ display: 'grid', gap: 8, marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--color-border-subtle)' }}>
              {agents.map(agent => (
                <div key={agent.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <div>
                    <strong style={{ display: 'block', fontSize: 13, color: 'var(--color-heading)' }}>{agent.name}</strong>
                    <small style={{ fontSize: 11.5, color: 'var(--color-body)' }}>{agent.role}</small>
                  </div>
                  <button type="button" onClick={() => onToggleAgent(agent.name)}>
                    <StatusPill status={agent.status} />
                  </button>
                </div>
              ))}
              <button type="button" className="btn btn-secondary btn-sm" style={{ marginTop: 4 }} onClick={onCreateAgent}>
                <Plus size={14} /> Create agent
              </button>
            </div>
          ) : (
            <button type="button" className="btn btn-secondary btn-sm" style={{ width: '100%' }} onClick={() => onNavigate('agents')}>
              Open AI Agent Studio <ArrowRight size={14} />
            </button>
          )}
        </section>
      </div>

      <p className="wf-hint" style={{ marginTop: 18 }}>
        Demo workspace · Metrics and activity shown are sample data. Use the sidebar or <kbd>⌘ K</kbd> to jump between pages.
      </p>
    </>
  )
}
