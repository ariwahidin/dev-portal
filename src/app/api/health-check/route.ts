import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import { pingProject, saveHealthLog } from '@/lib/health'
import type { Project } from '@/types'

// Protect with CRON_SECRET so only trusted callers trigger it
export async function GET(req: Request) {
  const secret = req.headers.get('x-cron-secret')
  if (secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const db = getDb()
  const projects = db.prepare(`SELECT * FROM projects WHERE health_url IS NOT NULL AND health_url != ''`).all() as Project[]

  const results = await Promise.allSettled(
    projects.map(async (p) => {
      const { status, latency_ms, http_code } = await pingProject(p)
      saveHealthLog(p.id, status, latency_ms, http_code)
      return { slug: p.slug, status, latency_ms }
    })
  )

  return NextResponse.json({ checked: results.length, ts: new Date().toISOString() })
}
