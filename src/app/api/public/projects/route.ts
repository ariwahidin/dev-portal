import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import { getLastHealthPerProject } from '@/lib/health'
import type { Project } from '@/types'

export async function GET() {
  const db = getDb()
  const projects = db.prepare(`SELECT * FROM projects ORDER BY sort_order, name`).all() as Project[]
  const healthMap = getLastHealthPerProject()

  const data = projects.map(p => {
    const h = healthMap[p.id]
    const last_status = p.status_override !== 'auto' ? p.status_override : (h?.status ?? 'unknown')
    return {
      id: p.id, name: p.name, slug: p.slug,
      description: p.description, stack: p.stack,
      url: p.url, docs_url: p.docs_url, color: p.color,
      last_status, last_latency_ms: h?.latency_ms ?? null,
    }
  })

  return NextResponse.json(data)
}
