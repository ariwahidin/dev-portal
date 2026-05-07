import { getDb } from './db'
import type { Project } from '@/types'

export async function pingProject(project: Project): Promise<{
  status: 'up' | 'down'
  latency_ms: number
  http_code: number | null
}> {
  if (!project.health_url) {
    return { status: 'down', latency_ms: 0, http_code: null }
  }

  const start = Date.now()
  try {
    const res = await fetch(project.health_url, {
      method: 'GET',
      signal: AbortSignal.timeout(5000),
    })
    const latency_ms = Date.now() - start
    const status = res.ok ? 'up' : 'down'
    return { status, latency_ms, http_code: res.status }
  } catch {
    const latency_ms = Date.now() - start
    return { status: 'down', latency_ms, http_code: null }
  }
}

export function saveHealthLog(
  projectId: number,
  status: 'up' | 'down',
  latencyMs: number,
  httpCode: number | null
) {
  const db = getDb()
  db.prepare(`
    INSERT INTO health_logs (project_id, status, latency_ms, http_code)
    VALUES (?, ?, ?, ?)
  `).run(projectId, status, latencyMs, httpCode)
}

export function getLastHealthPerProject(): Record<number, {
  status: string
  latency_ms: number | null
  checked_at: string | null
}> {
  const db = getDb()
  const rows = db.prepare(`
    SELECT h.project_id, h.status, h.latency_ms, h.checked_at
    FROM health_logs h
    INNER JOIN (
      SELECT project_id, MAX(checked_at) as max_checked
      FROM health_logs
      GROUP BY project_id
    ) latest ON h.project_id = latest.project_id AND h.checked_at = latest.max_checked
  `).all() as any[]

  const result: Record<number, any> = {}
  for (const row of rows) {
    result[row.project_id] = {
      status: row.status,
      latency_ms: row.latency_ms,
      checked_at: row.checked_at,
    }
  }
  return result
}
