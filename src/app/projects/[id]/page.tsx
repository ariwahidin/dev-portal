import { auth } from '@/lib/auth'
import { getDb } from '@/lib/db'
import { notFound } from 'next/navigation'
import StatusBadge from '@/components/StatusBadge'
import type { Project, HealthLog } from '@/types'

export const dynamic = 'force-dynamic'

export default async function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const db = getDb()
  const project = db.prepare(`SELECT * FROM projects WHERE id = ? OR slug = ?`)
    .get(id, id) as Project | undefined
  if (!project) notFound()

  const logs = db.prepare(`
    SELECT * FROM health_logs WHERE project_id = ? ORDER BY checked_at DESC LIMIT 30
  `).all(project.id) as HealthLog[]

  const lastLog = logs[0]
  const effectiveStatus = project.status_override !== 'auto'
    ? project.status_override
    : (lastLog?.status ?? 'unknown')
  const isOverride = project.status_override !== 'auto'

  const ACCENT: Record<string, string> = {
    blue:'#4f8ef7', teal:'#2ecfa8', amber:'#f5a623',
    coral:'#f05a40', green:'#5bbf4e', purple:'#a78bfa', gray:'#6b7280',
  }
  const accent = ACCENT[project.color] ?? ACCENT.gray

  return (
    <div style={{ maxWidth: '720px' }}>
      {/* Header */}
      <div style={{ marginBottom: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px', flexWrap: 'wrap' }}>
          <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 600, color: 'var(--text)' }}>{project.name}</h1>
          <StatusBadge status={effectiveStatus} />
          {isOverride && (
            <span style={{ fontSize: '10px', color: 'var(--text-dim)', fontFamily: 'IBM Plex Mono, monospace' }}>manual override</span>
          )}
        </div>
        {project.description && (
          <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.6 }}>{project.description}</p>
        )}
      </div>

      {/* Info cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '24px' }}>
        {project.stack && (
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', padding: '16px' }}>
            <div style={{ fontSize: '10px', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.08em', fontFamily: 'IBM Plex Mono, monospace', marginBottom: '6px' }}>Stack</div>
            <div style={{ fontSize: '13px', color: 'var(--text)', fontFamily: 'IBM Plex Mono, monospace' }}>{project.stack}</div>
          </div>
        )}
        {lastLog && (
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', padding: '16px' }}>
            <div style={{ fontSize: '10px', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.08em', fontFamily: 'IBM Plex Mono, monospace', marginBottom: '6px' }}>Last ping</div>
            <div style={{ fontSize: '13px', color: 'var(--text)', fontFamily: 'IBM Plex Mono, monospace' }}>
              {lastLog.latency_ms}ms · HTTP {lastLog.http_code ?? 'n/a'}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-dim)', marginTop: '4px', fontFamily: 'IBM Plex Mono, monospace' }}>{lastLog.checked_at}</div>
          </div>
        )}
      </div>

      {/* Links */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '32px', flexWrap: 'wrap' }}>
        {project.url && (
          <a href={project.url} target="_blank" style={{
            fontSize: '12px', padding: '7px 14px',
            border: `1px solid ${accent}50`, borderRadius: '6px',
            color: accent, fontFamily: 'IBM Plex Mono, monospace',
            textDecoration: 'none',
          }}>open app ↗</a>
        )}
        {project.docs_url && (
          <a href={project.docs_url} target="_blank" style={{
            fontSize: '12px', padding: '7px 14px',
            border: '1px solid var(--border)', borderRadius: '6px',
            color: 'var(--text-muted)', fontFamily: 'IBM Plex Mono, monospace',
            textDecoration: 'none',
          }}>docs ↗</a>
        )}
        {project.repo_url && (
          <a href={project.repo_url} target="_blank" style={{
            fontSize: '12px', padding: '7px 14px',
            border: '1px solid var(--border)', borderRadius: '6px',
            color: 'var(--text-muted)', fontFamily: 'IBM Plex Mono, monospace',
            textDecoration: 'none',
          }}>repo ↗</a>
        )}
      </div>

      {/* Health log */}
      <div style={{ fontSize: '11px', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.08em', fontFamily: 'IBM Plex Mono, monospace', marginBottom: '12px' }}>
        Health log (last 30)
      </div>

      {logs.length === 0 ? (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', padding: '24px', fontSize: '13px', color: 'var(--text-dim)', fontFamily: 'IBM Plex Mono, monospace' }}>
          Belum ada health check data.
        </div>
      ) : (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['Time','Status','Latency','HTTP'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '10px 16px', fontSize: '10px', color: 'var(--text-dim)', fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase', fontFamily: 'IBM Plex Mono, monospace' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {logs.map((log, i) => (
                <tr key={log.id} style={{ borderBottom: i < logs.length - 1 ? '1px solid var(--border)' : 'none' }}>
                  <td style={{ padding: '10px 16px', color: 'var(--text-dim)', fontFamily: 'IBM Plex Mono, monospace' }}>{log.checked_at}</td>
                  <td style={{ padding: '10px 16px' }}><StatusBadge status={log.status} /></td>
                  <td style={{ padding: '10px 16px', color: 'var(--text)', fontFamily: 'IBM Plex Mono, monospace' }}>{log.latency_ms != null ? `${log.latency_ms}ms` : '-'}</td>
                  <td style={{ padding: '10px 16px', color: 'var(--text-muted)', fontFamily: 'IBM Plex Mono, monospace' }}>{log.http_code ?? '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}