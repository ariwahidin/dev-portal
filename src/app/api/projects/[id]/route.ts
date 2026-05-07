import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { getDb } from '@/lib/db'

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const db = getDb()
  const project = db.prepare(`SELECT * FROM projects WHERE id = ? OR slug = ?`).get(id, id)
  if (!project) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const logs = db.prepare(`
    SELECT * FROM health_logs WHERE project_id = ? ORDER BY checked_at DESC LIMIT 20
  `).all((project as any).id)

  return NextResponse.json({ project, logs })
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session || (session.user as any)?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { id } = await params
  const body = await req.json()
  const db = getDb()

  // Build dynamic SET clause only for fields that exist in body
  const allowed = ['name','description','stack','url','health_url','docs_url','repo_url','status_override','color','sort_order']
  const fields = Object.keys(body).filter(k => allowed.includes(k))
  if (fields.length === 0) return NextResponse.json({ error: 'No valid fields' }, { status: 400 })

  const setClause = fields.map(f => `${f} = @${f}`).join(', ')
  const values = Object.fromEntries(fields.map(f => [f, body[f]]))

  db.prepare(`UPDATE projects SET ${setClause}, updated_at = datetime('now') WHERE id = @id`)
    .run({ ...values, id })

  return NextResponse.json({ ok: true })
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session || (session.user as any)?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { id } = await params
  const db = getDb()
  db.prepare(`DELETE FROM projects WHERE id = ?`).run(id)
  return NextResponse.json({ ok: true })
}
