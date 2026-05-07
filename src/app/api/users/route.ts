import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { getDb } from '@/lib/db'
import bcrypt from 'bcryptjs'

export async function GET() {
  const session = await auth()
  if (!session || (session.user as any)?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const db = getDb()
  const users = db.prepare(`SELECT id, username, role, created_at FROM users ORDER BY id`).all()
  return NextResponse.json(users)
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session || (session.user as any)?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { username, password, role } = await req.json()
  if (!username || !password) {
    return NextResponse.json({ error: 'username and password required' }, { status: 400 })
  }

  const hash = await bcrypt.hash(password, 10)
  const db = getDb()
  try {
    const result = db.prepare(`
      INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)
    `).run(username, hash, role ?? 'viewer')
    return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 })
  } catch (e: any) {
    if (e.message?.includes('UNIQUE')) {
      return NextResponse.json({ error: 'Username already exists' }, { status: 409 })
    }
    throw e
  }
}

export async function DELETE(req: Request) {
  const session = await auth()
  if (!session || (session.user as any)?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { id } = await req.json()
  const db = getDb()
  db.prepare(`DELETE FROM users WHERE id = ?`).run(id)
  return NextResponse.json({ ok: true })
}
