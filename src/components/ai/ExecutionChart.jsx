import React, { useState } from 'react'
import { motion } from 'framer-motion'

const DATASETS = {
  'Last 7 Days': {
    labels: ['May 13', 'May 14', 'May 15', 'May 16', 'May 17', 'May 18', 'May 19'],
    success: [180, 240, 210, 310, 345, 290, 360],
    failed: [48, 36, 42, 28, 22, 30, 18],
    review: [24, 30, 22, 18, 20, 16, 14],
  },
  'Last 30 Days': {
    labels: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4', 'Wk 5', 'Wk 6', 'Wk 7'],
    success: [210, 255, 280, 320, 305, 352, 388],
    failed: [42, 39, 31, 26, 28, 21, 16],
    review: [32, 28, 25, 22, 18, 17, 12],
  },
  'Last 90 Days': {
    labels: ['Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'],
    success: [145, 190, 240, 275, 315, 348, 392],
    failed: [52, 44, 38, 30, 26, 20, 15],
    review: [35, 32, 26, 22, 19, 14, 11],
  },
}

function buildSmoothPath(points) {
  if (points.length < 2) return ''
  let d = `M ${points[0].x} ${points[0].y}`
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i]
    const p1 = points[i + 1]
    const cx = (p0.x + p1.x) / 2
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`
  }
  return d
}

export function ExecutionChart({ range = 'Last 7 Days', height = 220, chartData }) {
  const [hoverIdx, setHoverIdx] = useState(null)
  const data = chartData || DATASETS[range] || DATASETS['Last 7 Days']
  const W = 680
  const H = 200
  const rawMax = Math.max(0, ...data.success, ...data.failed, ...data.review)
  const maxVal = chartData ? Math.max(5, Math.ceil(rawMax / 5) * 5) : 400
  const yLabels = [maxVal, maxVal * 0.75, maxVal * 0.5, maxVal * 0.25, 0].map(Math.round)
  const stepX = W / (data.labels.length - 1)

  const toPoints = arr => arr.map((val, i) => ({
    x: i * stepX,
    y: H - (val / maxVal) * (H - 16) - 8,
    val,
  }))

  const sPts = toPoints(data.success)
  const fPts = toPoints(data.failed)
  const rPts = toPoints(data.review)
  const sPath = buildSmoothPath(sPts)
  const fPath = buildSmoothPath(fPts)
  const rPath = buildSmoothPath(rPts)
  const areaPath = `${sPath} L ${W} ${H} L 0 ${H} Z`

  return (
    <div className="exec-chart-wrap" style={{ height }}>
      <div className="exec-chart-y">
        {yLabels.map((label, index) => <span key={index}>{label}</span>)}
      </div>

      <svg
        className="exec-chart-svg"
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={`Workflow execution chart for ${range}`}
        onMouseLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id="wf-exec-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#635BFF" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#635BFF" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {[16, 62, 108, 154, 192].map(y => (
          <line key={y} x1="0" y1={y} x2={W} y2={y} stroke="#E5E7EB" strokeDasharray="3 5" strokeWidth="1" />
        ))}

        <motion.path
          key={`area-${range}`}
          d={areaPath}
          fill="url(#wf-exec-fill)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
        />

        <motion.path
          key={`s-${range}`}
          d={sPath}
          fill="none"
          stroke="#635BFF"
          strokeWidth="2.5"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        />

        <motion.path
          key={`f-${range}`}
          d={fPath}
          fill="none"
          stroke="#DC2626"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.85, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        />

        <motion.path
          key={`r-${range}`}
          d={rPath}
          fill="none"
          stroke="#F59E0B"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.85, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
        />

        {hoverIdx !== null && (
          <line
            x1={sPts[hoverIdx].x}
            y1="8"
            x2={sPts[hoverIdx].x}
            y2={H}
            stroke="#635BFF"
            strokeOpacity="0.35"
            strokeDasharray="4 4"
          />
        )}

        {sPts.map((pt, i) => (
          <g key={i} onMouseEnter={() => setHoverIdx(i)} style={{ cursor: 'crosshair' }}>
            <rect x={pt.x - stepX / 2} y={0} width={stepX} height={H} fill="transparent" />
            <circle cx={pt.x} cy={pt.y} r={hoverIdx === i ? 5.5 : 3.5} fill="#635BFF" stroke="#fff" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
            <circle cx={fPts[i].x} cy={fPts[i].y} r={hoverIdx === i ? 4.5 : 3} fill="#DC2626" stroke="#fff" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            <circle cx={rPts[i].x} cy={rPts[i].y} r={hoverIdx === i ? 4.5 : 3} fill="#F59E0B" stroke="#fff" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          </g>
        ))}
      </svg>

      {hoverIdx !== null && (
        <div
          style={{
            position: 'absolute',
            top: 4,
            left: `calc(36px + ${Math.min(72, Math.max(2, (hoverIdx / (data.labels.length - 1)) * 100 - 10))}%)`,
            background: '#111827',
            color: '#fff',
            borderRadius: 10,
            padding: '8px 12px',
            fontSize: 11.5,
            boxShadow: '0 10px 24px rgba(15,23,42,0.22)',
            pointerEvents: 'none',
            zIndex: 10,
            whiteSpace: 'nowrap',
          }}
        >
          <strong style={{ display: 'block', marginBottom: 4 }}>{data.labels[hoverIdx]}</strong>
          <div style={{ display: 'flex', gap: 10 }}>
            <span style={{ color: '#A5B4FC' }}>OK: {data.success[hoverIdx]}</span>
            <span style={{ color: '#FCA5A5' }}>Fail: {data.failed[hoverIdx]}</span>
            <span style={{ color: '#FCD34D' }}>Rev: {data.review[hoverIdx]}</span>
          </div>
        </div>
      )}

      <div className="exec-chart-x">
        {data.labels.map(label => <span key={label}>{label}</span>)}
      </div>
    </div>
  )
}
