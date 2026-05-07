'use client'

import Link from 'next/link'
import StatusBadge from './StatusBadge'

const ACCENT: Record<string, string> = {
  blue:   '#4f8ef7',
  teal:   '#2ecfa8',
  amber:  '#f5a623',
  coral:  '#f05a40',
  green:  '#5bbf4e',
  purple: '#a78bfa',
  gray:   '#6b7280',
}

interface Props {
  project: {
    id: number; name: string; slug: string
    description: string | null; stack: string | null
    url: string | null; docs_url: string | null
    color: string; last_status: string
    last_latency_ms: number | null; last_checked_at: string | null
  }
}

export default function ProjectCard({ project: p }: Props) {
  const accent = ACCENT[p.color] ?? ACCENT.gray

  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderTop: `2px solid ${accent}`,
      borderRadius: '8px',
      padding: '18px',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      transition: 'border-color 0.15s, box-shadow 0.15s',
    }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border-hi)'
        ;(e.currentTarget as HTMLDivElement).style.boxShadow = `0 4px 24px ${accent}12`
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border)'
        ;(e.currentTarget as HTMLDivElement).style.boxShadow = 'none'
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text)' }}>{p.name}</div>
          {p.stack && (
            <div style={{
              marginTop: '3px', fontSize: '11px',
              fontFamily: 'IBM Plex Mono, monospace',
              color: 'var(--text-dim)',
            }}>
              {p.stack}
            </div>
          )}
        </div>
        <StatusBadge status={p.last_status} />
      </div>

      {/* Description */}
      {p.description && (
        <p style={{
          margin: 0, fontSize: '12px',
          color: 'var(--text-muted)',
          lineHeight: 1.5,
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        } as any}>{p.description}</p>
      )}

      {/* Latency */}
      {p.last_latency_ms != null && (
        <div style={{
          fontSize: '11px',
          fontFamily: 'IBM Plex Mono, monospace',
          color: 'var(--text-dim)',
        }}>
          {p.last_latency_ms}ms
        </div>
      )}

      {/* Actions */}
      <div style={{ display: 'flex', gap: '8px', marginTop: 'auto', flexWrap: 'wrap' }}>
        <Link href={`/projects/${p.id}`} style={{
          fontSize: '11px', padding: '5px 10px',
          border: '1px solid var(--border)',
          borderRadius: '5px', color: 'var(--text-muted)',
          fontFamily: 'IBM Plex Mono, monospace',
        }}>
          detail →
        </Link>
        {p.url && (
          <a href={p.url} target="_blank" style={{
            fontSize: '11px', padding: '5px 10px',
            border: '1px solid var(--border)',
            borderRadius: '5px', color: accent,
            fontFamily: 'IBM Plex Mono, monospace',
          }}>
            open ↗
          </a>
        )}
        {p.docs_url && (
          <a href={p.docs_url} target="_blank" style={{
            fontSize: '11px', padding: '5px 10px',
            border: '1px solid var(--border)',
            borderRadius: '5px', color: 'var(--text-muted)',
            fontFamily: 'IBM Plex Mono, monospace',
          }}>
            docs ↗
          </a>
        )}
      </div>
    </div>
  )
}
