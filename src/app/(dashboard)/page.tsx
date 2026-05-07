'use client'

import { useEffect, useState, useMemo } from 'react'
import ProjectCard from '@/components/ProjectCard'

interface Project {
  id: number; name: string; slug: string; description: string | null
  stack: string | null; url: string | null; docs_url: string | null
  color: string; last_status: string; last_latency_ms: number | null
  last_checked_at: string | null
}

export default function DashboardPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch('/api/projects').then(r => r.json()).then(setProjects)
  }, [])

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    if (!q) return projects
    return projects.filter(p =>
      p.name.toLowerCase().includes(q) ||
      (p.stack ?? '').toLowerCase().includes(q) ||
      (p.description ?? '').toLowerCase().includes(q)
    )
  }, [projects, search])

  const upCount   = projects.filter(p => p.last_status === 'up').length
  const downCount = projects.filter(p => p.last_status === 'down').length
  const unkCount  = projects.filter(p => p.last_status === 'unknown').length

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-dim)', fontFamily: 'IBM Plex Mono, monospace', marginBottom: '6px' }}>Systems overview</div>
        <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 600, color: 'var(--text)' }}>Dashboard</h1>
      </div>

      {/* Stats */}
      <div style={{ display: 'flex', gap: '1px', background: 'var(--border)', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border)', marginBottom: '24px' }}>
        {[
          { label: 'Total',   value: projects.length, color: 'var(--text)' },
          { label: 'Up',      value: upCount,         color: '#5bbf4e' },
          { label: 'Down',    value: downCount,        color: '#f05a40' },
          { label: 'Unknown', value: unkCount,         color: 'var(--text-dim)' },
        ].map(s => (
          <div key={s.label} style={{ flex: 1, padding: '14px 20px', background: 'var(--bg-card)' }}>
            <div style={{ fontSize: '22px', fontWeight: 600, color: s.color, fontFamily: 'IBM Plex Mono, monospace' }}>{s.value}</div>
            <div style={{ fontSize: '11px', color: 'var(--text-dim)', marginTop: '2px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: '20px' }}>
        <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)', fontSize: '14px', pointerEvents: 'none' }}>⌕</span>
        <input
          type="text"
          placeholder="Search project..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            width: '100%', padding: '9px 12px 9px 34px',
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            borderRadius: '7px', color: 'var(--text)', fontSize: '13px',
            outline: 'none', fontFamily: 'IBM Plex Mono, monospace', boxSizing: 'border-box',
          }}
          onFocus={e => e.target.style.borderColor = 'var(--blue)'}
          onBlur={e => e.target.style.borderColor = 'var(--border)'}
        />
        {search && (
          <button onClick={() => setSearch('')} style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-dim)', cursor: 'pointer', fontSize: '16px', lineHeight: 1 }}>×</button>
        )}
      </div>

      {search && (
        <div style={{ marginBottom: '14px', fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'IBM Plex Mono, monospace' }}>
          {filtered.length} result{filtered.length !== 1 ? 's' : ''} for "{search}"
        </div>
      )}

      {/* Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
        {filtered.map(p => <ProjectCard key={p.id} project={p} />)}
      </div>
    </div>
  )
}
