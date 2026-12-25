import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CircleAlert, CircleCheck, Info, Sparkles, X } from 'lucide-react'

export function BrandMark({ size = 'md', showSubtitle = true, href = '#/' }) {
  return (
    <a className="wf-brand" href={href} aria-label="Workforce AI home">
      <span className={`wf-brand-mark ${size === 'sm' ? 'sm' : ''}`}>
        <Sparkles size={size === 'sm' ? 15 : 18} />
      </span>
      <span className="wf-brand-text">
        <strong>Workforce AI</strong>
        {showSubtitle && <small>AI Workforce Platform</small>}
      </span>
    </a>
  )
}

export function StatusPill({ status, label }) {
  const key = String(status || 'neutral').toLowerCase().replaceAll(' ', '-')
  return (
    <span className={`status-pill ${key}`}>
      <span className="dot" />
      {label || status}
    </span>
  )
}

export function AnimatedCounter({ value, prefix = '', suffix = '', decimals = 0, duration = 900 }) {
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    const prefersReduced = typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) {
      setDisplay(value)
      return
    }
    let frameId
    const start = performance.now()
    const tick = now => {
      const progress = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(value * eased)
      if (progress < 1) frameId = requestAnimationFrame(tick)
    }
    frameId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameId)
  }, [value, duration])

  const formatted = decimals > 0
    ? display.toFixed(decimals)
    : Math.round(display).toLocaleString()

  return <>{prefix}{formatted}{suffix}</>
}

export function Sparkline({ color = '#635BFF', path }) {
  return (
    <svg className="db-sparkline" viewBox="0 0 160 32" preserveAspectRatio="none" aria-hidden="true">
      <path
        d={`${path} L160 32 L0 32 Z`}
        fill={color}
        fillOpacity="0.08"
      />
      <path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth="2.1"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

export function NoticeBanner({ tone = 'info', message, onDismiss }) {
  if (!message) return null
  const Icon = tone === 'success' ? CircleCheck : tone === 'error' || tone === 'warning' ? CircleAlert : Info
  return (
    <AnimatePresence>
      <motion.div
        className={`wf-notice ${tone}`}
        role="status"
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.2 }}
      >
        <Icon size={17} />
        <span>{message}</span>
        {onDismiss && (
          <button type="button" aria-label="Dismiss message" onClick={onDismiss}>
            <X size={15} />
          </button>
        )}
      </motion.div>
    </AnimatePresence>
  )
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="wf-empty">
      <span className="wf-empty-icon">{Icon && <Icon size={22} />}</span>
      <strong>{title}</strong>
      <p>{description}</p>
      {action}
    </div>
  )
}

export function WaveformIndicator({ active = true, color = 'currentColor' }) {
  return (
    <span className="wf-waveform" style={{ color, opacity: active ? 1 : 0.3 }} aria-hidden="true">
      <i /><i /><i /><i />
    </span>
  )
}

export function Skeleton({ height = 16, width = '100%', radius = 8, style }) {
  return (
    <div
      className="wf-skeleton"
      style={{ height, width, borderRadius: radius, ...style }}
      aria-hidden="true"
    />
  )
}

export function Modal({ open, onClose, title, subtitle, icon: Icon, children, width = 480 }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="wf-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
        >
          <motion.div
            className="wf-modal"
            style={{ width: `min(${width}px, 100%)` }}
            initial={{ opacity: 0, scale: 0.95, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={e => e.stopPropagation()}
          >
            <div className="wf-modal-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                {Icon && (
                  <span className="db-kpi-icon tone-primary" style={{ width: 40, height: 40 }}>
                    <Icon size={19} />
                  </span>
                )}
                <div>
                  <h2 style={{ fontSize: 18 }}>{title}</h2>
                  {subtitle && <p style={{ fontSize: 13, marginTop: 2 }}>{subtitle}</p>}
                </div>
              </div>
              <button className="icon-btn sm" type="button" onClick={onClose} aria-label="Close modal">
                <X size={16} />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function PageReveal({ children, className = '', delay = 0 }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  )
}
