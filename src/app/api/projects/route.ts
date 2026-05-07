import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { getDb } from '@/lib/db'
import { getLastHealthPerProject } from '@/lib/health'
import type { Project } from '@/types'

export async function GET() {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const db = getDb()
  const projects = db.prepare(`SELECT * FROM projects ORDER BY sort_order, name`).all() as Project[]
  const healthMap = getLastHealthPerProject()

  const data = projects.map((p) => {
    const h = healthMap[p.id]
    const lastStatus = p.status_override !== 'auto'
      ? p.status_override
      : (h?.status ?? 'unknown')
    return {
      ...p,
      last_status: lastStatus,
      last_latency_ms: h?.latency_ms ?? null,
      last_checked_at: h?.checked_at ?? null,
    }
  })

  return NextResponse.json(data)
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session || (session.user as any)?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json()
  const db = getDb()
  try {
    const result = db.prepare(`
      INSERT INTO projects (name, slug, description, stack, url, health_url, docs_url, repo_url, color, sort_order)
      VALUES (@name, @slug, @description, @stack, @url, @health_url, @docs_url, @repo_url, @color, @sort_order)
    `).run({
      name: body.name,
      slug: body.slug,
      description: body.description ?? null,
      stack: body.stack ?? null,
      url: body.url ?? null,
      health_url: body.health_url ?? null,
      docs_url: body.docs_url ?? null,
      repo_url: body.repo_url ?? null,
      color: body.color ?? 'blue',
      sort_order: body.sort_order ?? 99,
    })
    return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 })
  } catch (e: any) {
    if (e.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return NextResponse.json({ error: 'Slug sudah dipakai, gunakan slug lain.' }, { status: 409 })
    }
    throw e
  }

}
