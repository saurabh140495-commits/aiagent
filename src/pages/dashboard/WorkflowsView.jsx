import React, { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft, Check, CircleAlert, CircleCheck, CirclePause,
  Play, Plus, Search, Workflow, X, Zap
} from 'lucide-react'
import { starterWorkflows, workflowNodeTypes } from '../../data/platformData'
import { EmptyState, NoticeBanner, StatusPill } from '../../components/ui/Primitives'

function VisualWorkflowBuilder({ onCancel, onSave, initialName = '' }) {
  const canvasRef = useRef(null)
  const [name, setName] = useState(initialName)
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState('agent-node')
  const [draggedNodeId, setDraggedNodeId] = useState('')
  const [notice, setNotice] = useState('')
  const [runningIdx, setRunningIdx] = useState(-1)
  const [nodes, setNodes] = useState([
    { id: 'trigger-node', type: 'Trigger', title: 'New request', description: 'When a request arrives', x: 14, y: 48 },
    { id: 'agent-node', type: 'AI Agent', title: 'AI Receptionist', description: 'Reason & choose action', x: 39, y: 48 },
    { id: 'action-node', type: 'Action', title: 'Book appointment', description: 'Create calendar event', x: 65, y: 48 },
    { id: 'end-node', type: 'End', title: 'Complete', description: 'Return confirmation', x: 87, y: 48 },
  ])

  const selected = nodes.find(n => n.id === selectedId) || nodes[0]
  const visibleTypes = workflowNodeTypes.filter(n => `${n.title} ${n.description} ${n.group}`.toLowerCase().includes(search.toLowerCase()))
  const specFor = type => workflowNodeTypes.find(n => n.type === type) || workflowNodeTypes[1]

  const addNode = (type, pos) => {
    const spec = specFor(type)
    const id = `${type.toLowerCase().replaceAll(' ', '-')}-${Date.now()}`
    const nextIdx = nodes.length - 1
    const fallback = { x: Math.min(86, 18 + (nextIdx % 4) * 20), y: 26 + Math.floor(nextIdx / 4) * 28 }
    const node = { id, type, title: spec.title, description: spec.description, ...(pos || fallback) }
    setNodes(curr => {
      const endIdx = curr.findIndex(n => n.type === 'End')
      return endIdx < 0 ? [...curr, node] : [...curr.slice(0, endIdx), node, ...curr.slice(endIdx)]
    })
    setSelectedId(id)
  }

  const handleDrop = e => {
    e.preventDefault()
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return
    const pos = {
      x: Math.max(10, Math.min(90, ((e.clientX - rect.left) / rect.width) * 100)),
      y: Math.max(14, Math.min(86, ((e.clientY - rect.top) / rect.height) * 100)),
    }
    const movedId = e.dataTransfer.getData('application/x-workflow-node')
    if (movedId) {
      setNodes(curr => curr.map(n => n.id === movedId ? { ...n, ...pos } : n))
      setSelectedId(movedId)
    } else {
      const type = e.dataTransfer.getData('text/plain')
      if (type) addNode(type, pos)
    }
    setDraggedNodeId('')
  }

  const runSimulation = () => {
    setRunningIdx(0)
    setNotice('Running simulated workflow preview across all nodes...')
    let idx = 0
    const timer = setInterval(() => {
      idx += 1
      if (idx >= nodes.length) {
        clearInterval(timer)
        setRunningIdx(-1)
        setNotice('Simulation completed cleanly! Connect integrations to run live.')
      } else {
        setRunningIdx(idx)
      }
    }, 650)
  }

  const changeNode = (key, value) => setNodes(curr => curr.map(n => n.id === selectedId ? { ...n, [key]: value } : n))
  const removeNode = id => {
    setNodes(curr => curr.filter(n => n.id !== id))
    if (selectedId === id) setSelectedId(nodes.find(n => n.id !== id)?.id || '')
  }

  const save = e => {
    e.preventDefault()
    if (!name.trim() || nodes.length < 2) return
    onSave({
      name: name.trim(),
      trigger: nodes.find(n => n.type === 'Trigger')?.title || 'Manual start',
      agent: nodes.find(n => n.type === 'AI Agent')?.title || 'Unassigned',
      nodes,
      status: 'Paused',
      runs: '0',
      updated: 'Just now',
    })
  }

  return (
    <form className="wf-builder-shell" onSubmit={save}>
      <header className="wf-builder-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onCancel}><ArrowLeft size={15} /> Workflows</button>
          <input className="wf-input" style={{ minHeight: 34, width: 220, fontWeight: 600 }} required value={name} onChange={e => setName(e.target.value)} placeholder="Untitled workflow" aria-label="Workflow name" />
          <StatusPill status="draft" label="Draft" />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setNodes(curr => curr.map((n, i) => ({ ...n, x: Math.min(88, 13 + i * (74 / Math.max(1, curr.length - 1))), y: 48 })))}>
            Tidy layout
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={runSimulation} disabled={runningIdx >= 0}>
            <Play size={14} /> {runningIdx >= 0 ? 'Simulating...' : 'Test flow'}
          </button>
          <button type="submit" className="btn btn-primary btn-sm" disabled={!name.trim()}>
            <Check size={14} /> Save workflow
          </button>
        </div>
      </header>

      {notice && <div style={{ padding: '10px 16px', background: 'var(--color-primary-softer)', borderBottom: '1px solid var(--color-primary-border)', fontSize: 12.5, color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}><span>{notice}</span><button type="button" onClick={() => setNotice('')}><X size={14} /></button></div>}

      <div className="wf-builder-body">
        <aside className="wf-builder-palette">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: 11.5, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-muted)' }}>Nodes Library</strong>
            <span className="chip">{visibleTypes.length}</span>
          </div>
          <label className="wf-search" style={{ height: 34 }}><Search size={13} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search nodes" /></label>
          {visibleTypes.map(({ type, title, description, icon: Icon, tone }) => (
            <button
              key={type}
              type="button"
              className="wf-palette-node"
              draggable
              onDragStart={e => { e.dataTransfer.setData('text/plain', type); e.dataTransfer.effectAllowed = 'copy' }}
              onClick={() => addNode(type)}
            >
              <span className={`db-kpi-icon tone-${tone}`} style={{ width: 30, height: 30 }}><Icon size={14} /></span>
              <span style={{ flex: 1 }}><strong>{title}</strong><small>{description}</small></span>
              <Plus size={13} color="#94A3B8" />
            </button>
          ))}
        </aside>

        <div
          ref={canvasRef}
          className="wf-canvas"
          onDragOver={e => e.preventDefault()}
          onDrop={handleDrop}
        >
          <svg className="wf-canvas-edges" viewBox="0 0 1000 540" preserveAspectRatio="none" aria-hidden="true">
            {nodes.slice(0, -1).map((node, index) => {
              const next = nodes[index + 1]
              if (!next) return null
              const sx = node.x * 10
              const sy = node.y * 5.4
              const ex = next.x * 10
              const ey = next.y * 5.4
              const bend = (ex - sx) * 0.45
              const d = `M ${sx} ${sy} C ${sx + bend} ${sy}, ${ex - bend} ${ey}, ${ex} ${ey}`
              return (
                <g key={`${node.id}-${next.id}`}>
                  <path className="edge-base" d={d} />
                  <path className="edge-flow" d={d} />
                </g>
              )
            })}
          </svg>

          {nodes.map((node, idx) => {
            const spec = specFor(node.type)
            const Icon = spec.icon
            return (
              <button
                key={node.id}
                type="button"
                draggable
                className={`wf-canvas-node ${selectedId === node.id ? 'selected' : ''} ${runningIdx === idx ? 'executing' : ''}`}
                style={{ left: `${node.x}%`, top: `${node.y}%` }}
                onClick={() => setSelectedId(node.id)}
                onDragStart={e => { e.dataTransfer.setData('application/x-workflow-node', node.id); setDraggedNodeId(node.id) }}
                onDragEnd={() => setDraggedNodeId('')}
              >
                <span className={`db-kpi-icon tone-${spec.tone}`} style={{ width: 32, height: 32 }}><Icon size={15} /></span>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <strong>{node.title}</strong>
                  <small>{node.description}</small>
                </div>
              </button>
            )
          })}
        </div>

        <aside className="wf-builder-props">
          <h3 style={{ fontSize: 14 }}>Node Inspector</h3>
          {selected ? (
            <>
              <div className="wf-field"><span>Node title</span><input className="wf-input" value={selected.title} onChange={e => changeNode('title', e.target.value)} maxLength="50" /></div>
              <div className="wf-field"><span>Description</span><textarea className="wf-textarea" rows="3" value={selected.description} onChange={e => changeNode('description', e.target.value)} maxLength="300" /></div>
              {selected.type === 'AI Agent' && (
                <div className="wf-field">
                  <span>Assigned agent</span>
                  <select className="wf-select" value={selected.assignedAgent || 'AI Receptionist'} onChange={e => changeNode('assignedAgent', e.target.value)}>
                    <option>AI Receptionist</option><option>Sales Follow-up</option><option>HR Assistant</option>
                  </select>
                </div>
              )}
              {selected.type === 'Trigger' && (
                <div className="wf-field">
                  <span>Trigger event</span>
                  <select className="wf-select" value={selected.trigger || 'New request'} onChange={e => changeNode('trigger', e.target.value)}>
                    <option>New request</option><option>Schedule</option><option>Webhook</option><option>Manual start</option>
                  </select>
                </div>
              )}
              {selected.type !== 'Trigger' && selected.type !== 'End' && (
                <button type="button" className="btn btn-danger btn-sm" onClick={() => removeNode(selected.id)}><X size={14} /> Remove node</button>
              )}
            </>
          ) : <p className="wf-hint">Select a node on the canvas to configure it.</p>}
          <div className="wf-proto-note" style={{ marginTop: 'auto' }}>
            <CircleAlert size={14} />
            <span>Builder UI preview. Connect a workflow runtime for live triggers.</span>
          </div>
        </aside>
      </div>
    </form>
  )
}

export function WorkflowsView({ openKey }) {
  const [workflows, setWorkflows] = useState(() => {
    try { return [...starterWorkflows, ...JSON.parse(window.localStorage.getItem('workforce-ai-workflows') || '[]')] }
    catch { return starterWorkflows }
  })
  const [filter, setFilter] = useState('All')
  const [builderOpen, setBuilderOpen] = useState(false)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    window.localStorage.setItem('workforce-ai-workflows', JSON.stringify(workflows.slice(starterWorkflows.length)))
  }, [workflows])
  useEffect(() => { if (openKey) setBuilderOpen(true) }, [openKey])

  const toggle = workflowName => setWorkflows(curr =>
    curr.map(w => w.name === workflowName ? { ...w, status: w.status === 'Paused' ? 'Active' : 'Paused', updated: 'Just now' } : w)
  )
  const shown = filter === 'All' ? workflows : workflows.filter(w => w.status === filter)

  if (builderOpen) {
    return (
      <VisualWorkflowBuilder
        onCancel={() => setBuilderOpen(false)}
        onSave={wf => {
          setWorkflows(curr => [wf, ...curr])
          setBuilderOpen(false)
          setNotice(`"${wf.name}" saved as a draft workflow.`)
        }}
      />
    )
  }

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <NoticeBanner tone="success" message={notice} onDismiss={() => setNotice('')} />
      <section className="wf-panel" style={{ overflow: 'hidden' }}>
        <div className="wf-panel-head" style={{ padding: '20px 22px 16px', marginBottom: 0, borderBottom: '1px solid var(--color-border-subtle)' }}>
          <div>
            <h2>{workflows.length} Workflows</h2>
            <p>Automate repeatable work and route each task to the right AI agent.</p>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setBuilderOpen(true)}>
            <Plus size={15} /> New Workflow
          </button>
        </div>

        <div style={{ padding: '14px 22px', borderBottom: '1px solid var(--color-border-subtle)' }}>
          <div className="wf-filter-pills">
            {['All', 'Active', 'Paused', 'Review'].map(val => (
              <button key={val} type="button" className={filter === val ? 'selected' : ''} onClick={() => setFilter(val)}>
                {val}{val === 'All' ? ` (${workflows.length})` : ''}
              </button>
            ))}
          </div>
        </div>

        <div className="wf-table-wrap">
          <table className="wf-table">
            <thead>
              <tr>
                <th>Workflow</th>
                <th>Trigger</th>
                <th>Assigned Agent</th>
                <th>Status</th>
                <th>Runs</th>
                <th>Updated</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {shown.map((wf, idx) => (
                <tr key={`${wf.name}-${idx}`}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span className={`db-kpi-icon tone-${['purple', 'green', 'blue', 'cyan', 'orange'][idx % 5]}`} style={{ width: 32, height: 32 }}><Workflow size={15} /></span>
                      <strong style={{ color: 'var(--color-heading)' }}>{wf.name}</strong>
                    </div>
                  </td>
                  <td>{wf.trigger}</td>
                  <td>{wf.agent}</td>
                  <td>
                    <button type="button" onClick={() => toggle(wf.name)}>
                      <StatusPill status={wf.status} />
                    </button>
                  </td>
                  <td style={{ fontVariantNumeric: 'tabular-nums' }}>{wf.runs}</td>
                  <td style={{ color: 'var(--color-muted)' }}>{wf.updated}</td>
                  <td>
                    <button type="button" className="icon-btn sm" aria-label={`Toggle ${wf.name}`} onClick={() => toggle(wf.name)}>
                      {wf.status === 'Active' ? <CirclePause size={15} /> : <CircleCheck size={15} />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {shown.length === 0 && (
            <EmptyState icon={Workflow} title={`No ${filter.toLowerCase()} workflows`} description="Try another status filter or create a new workflow." />
          )}
        </div>
      </section>
    </div>
  )
}
