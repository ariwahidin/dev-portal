'use client'

import { useEffect, useState, useMemo } from 'react'
import StatusBadge from '@/components/StatusBadge'

interface Project {
  id: number; name: string; slug: string; description: string | null
  stack: string | null; url: string | null; docs_url: string | null
  color: string; last_status: string; last_latency_ms: number | null
}

const ACCENT: Record<string, string> = {
  blue:'#4f8ef7', teal:'#2ecfa8', amber:'#f5a623',
  coral:'#f05a40', green:'#5bbf4e', purple:'#a78bfa', gray:'#6b7280',
}

export default function PublicDashboard() {
  const [projects, setProjects] = useState<Project[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/public/projects')
      .then(r => r.json())
      .then(d => { setProjects(d); setLoading(false) })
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

  const upCount = projects.filter(p => p.last_status === 'up').length
  const downCount = projects.filter(p => p.last_status === 'down').length

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', fontFamily: 'IBM Plex Sans, sans-serif' }}>
      {/* Top bar */}
      <div style={{
        borderBottom: '1px solid var(--border)',
        background: 'var(--bg-card)',
        padding: '0 32px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        height: '52px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '11px', fontFamily: 'IBM Plex Mono, monospace', letterSpacing: '0.12em', color: 'var(--text-dim)', textTransform: 'uppercase' }}>◈ DEV PORTAL</span>
          <span style={{ color: 'var(--border)' }}>|</span>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Systems status</span>
        </div>
        <a href="/login" style={{
          fontSize: '11px', padding: '5px 12px',
          border: '1px solid var(--border)', borderRadius: '5px',
          color: 'var(--text-muted)', fontFamily: 'IBM Plex Mono, monospace',
          textDecoration: 'none',
        }}>Login →</a>
      </div>

      <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '40px 24px' }}>
        {/* Header + stats */}
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ margin: '0 0 8px', fontSize: '28px', fontWeight: 600, color: 'var(--text)' }}>
            Systems Overview
          </h1>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{projects.length} systems</span>
            <span style={{ fontSize: '12px', color: '#5bbf4e', fontFamily: 'IBM Plex Mono, monospace' }}>● {upCount} up</span>
            {downCount > 0 && <span style={{ fontSize: '12px', color: '#f05a40', fontFamily: 'IBM Plex Mono, monospace' }}>● {downCount} down</span>}
          </div>
        </div>

        {/* Search */}
        <div style={{ position: 'relative', marginBottom: '28px' }}>
          <span style={{
            position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)',
            color: 'var(--text-dim)', fontSize: '14px', pointerEvents: 'none',
          }}>⌕</span>
          <input
            type="text"
            placeholder="Search by name, stack, description..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              width: '100%', padding: '10px 12px 10px 34px',
              background: 'var(--bg-card)', border: '1px solid var(--border)',
              borderRadius: '8px', color: 'var(--text)', fontSize: '13px',
              outline: 'none', fontFamily: 'IBM Plex Mono, monospace',
              boxSizing: 'border-box',
            }}
            onFocus={e => e.target.style.borderColor = 'var(--blue)'}
            onBlur={e => e.target.style.borderColor = 'var(--border)'}
          />
          {search && (
            <button onClick={() => setSearch('')} style={{
              position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)',
              background: 'none', border: 'none', color: 'var(--text-dim)',
              cursor: 'pointer', fontSize: '16px', lineHeight: 1,
            }}>×</button>
          )}
        </div>

        {/* Results count */}
        {search && (
          <div style={{ marginBottom: '16px', fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'IBM Plex Mono, monospace' }}>
            {filtered.length} result{filtered.length !== 1 ? 's' : ''} for "{search}"
          </div>
        )}

        {/* Cards */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-dim)', fontFamily: 'IBM Plex Mono, monospace', fontSize: '12px' }}>
            Loading...
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-dim)', fontFamily: 'IBM Plex Mono, monospace', fontSize: '12px' }}>
            No systems found
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
            {filtered.map(p => {
              const accent = ACCENT[p.color] ?? ACCENT.gray
              return (
                <div key={p.id} style={{
                  background: 'var(--bg-card)', border: '1px solid var(--border)',
                  borderTop: `2px solid ${accent}`, borderRadius: '8px', padding: '18px',
                  display: 'flex', flexDirection: 'column', gap: '12px',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text)' }}>{p.name}</div>
                      {p.stack && <div style={{ marginTop: '3px', fontSize: '11px', fontFamily: 'IBM Plex Mono, monospace', color: 'var(--text-dim)' }}>{p.stack}</div>}
                    </div>
                    <StatusBadge status={p.last_status} />
                  </div>
                  {p.description && (
                    <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.5 }}>{p.description}</p>
                  )}
                  {p.last_latency_ms != null && (
                    <div style={{ fontSize: '11px', fontFamily: 'IBM Plex Mono, monospace', color: 'var(--text-dim)' }}>
                      {p.last_latency_ms}ms
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: '8px', marginTop: 'auto', flexWrap: 'wrap' }}>
                    {p.url && (
                      <a href={p.url} target="_blank" style={{ fontSize: '11px', padding: '5px 10px', border: '1px solid var(--border)', borderRadius: '5px', color: accent, fontFamily: 'IBM Plex Mono, monospace', textDecoration: 'none' }}>
                        open ↗
                      </a>
                    )}
                    {p.docs_url && (
                      <a href={p.docs_url} target="_blank" style={{ fontSize: '11px', padding: '5px 10px', border: '1px solid var(--border)', borderRadius: '5px', color: 'var(--text-muted)', fontFamily: 'IBM Plex Mono, monospace', textDecoration: 'none' }}>
                        docs ↗
                      </a>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
