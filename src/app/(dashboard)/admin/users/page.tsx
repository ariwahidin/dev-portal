'use client'

import { useEffect, useState } from 'react'

interface User { id: number; username: string; role: string; created_at: string }

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '8px 10px',
  background: 'var(--bg)',
  border: '1px solid var(--border)',
  borderRadius: '6px',
  color: 'var(--text)', fontSize: '13px',
  outline: 'none',
  fontFamily: 'IBM Plex Mono, monospace',
}

const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: '10px',
  color: 'var(--text-dim)', marginBottom: '5px',
  textTransform: 'uppercase', letterSpacing: '0.08em',
  fontFamily: 'IBM Plex Mono, monospace',
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [form, setForm] = useState({ username: '', password: '', role: 'viewer' })
  const [msg, setMsg] = useState('')

  async function load() {
    const res = await fetch('/api/users')
    if (res.ok) setUsers(await res.json())
  }

  useEffect(() => { load() }, [])

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    if (res.ok) {
      setMsg('User ditambahkan.')
      setForm({ username: '', password: '', role: 'viewer' })
      load()
    } else {
      const d = await res.json()
      setMsg(d.error ?? 'Error')
    }
  }

  async function handleDelete(id: number) {
    if (!confirm('Hapus user ini?')) return
    await fetch('/api/users', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    load()
  }

  return (
    <div style={{ maxWidth: '600px' }}>
      <div style={{ marginBottom: '28px' }}>
        <div style={{ fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-dim)', fontFamily: 'IBM Plex Mono, monospace', marginBottom: '6px' }}>Admin</div>
        <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 600, color: 'var(--text)' }}>User management</h1>
      </div>

      {/* Table */}
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', overflow: 'hidden', marginBottom: '24px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              {['Username','Role','Created',''].map(h => (
                <th key={h} style={{ textAlign: 'left', padding: '10px 16px', fontSize: '10px', color: 'var(--text-dim)', fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase', fontFamily: 'IBM Plex Mono, monospace' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map((u, i) => (
              <tr key={u.id} style={{ borderBottom: i < users.length - 1 ? '1px solid var(--border)' : 'none' }}>
                <td style={{ padding: '12px 16px', color: 'var(--text)', fontWeight: 500, fontFamily: 'IBM Plex Mono, monospace' }}>{u.username}</td>
                <td style={{ padding: '12px 16px' }}>
                  <span style={{
                    fontSize: '10px', padding: '2px 7px', borderRadius: '4px',
                    fontFamily: 'IBM Plex Mono, monospace', fontWeight: 600,
                    background: u.role === 'admin' ? '#a78bfa20' : 'var(--bg)',
                    color: u.role === 'admin' ? 'var(--purple)' : 'var(--text-muted)',
                    border: `1px solid ${u.role === 'admin' ? '#a78bfa30' : 'var(--border)'}`,
                  }}>{u.role}</span>
                </td>
                <td style={{ padding: '12px 16px', color: 'var(--text-dim)', fontSize: '11px', fontFamily: 'IBM Plex Mono, monospace' }}>{u.created_at.slice(0,10)}</td>
                <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                  <button onClick={() => handleDelete(u.id)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '11px', color: 'var(--coral)', fontFamily: 'IBM Plex Mono, monospace' }}>
                    hapus
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add form */}
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', padding: '24px' }}>
        <h2 style={{ margin: '0 0 20px', fontSize: '14px', fontWeight: 600, color: 'var(--text)' }}>Tambah user</h2>
        <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={labelStyle}>Username</label>
            <input required value={form.username}
              onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
              style={inputStyle}
              onFocus={e => e.target.style.borderColor = 'var(--blue)'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
            />
          </div>
          <div>
            <label style={labelStyle}>Password</label>
            <input required type="password" value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              style={inputStyle}
              onFocus={e => e.target.style.borderColor = 'var(--blue)'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
            />
          </div>
          <div>
            <label style={labelStyle}>Role</label>
            <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))} style={inputStyle}>
              <option value="viewer">viewer</option>
              <option value="admin">admin</option>
            </select>
          </div>

          {msg && (
            <div style={{ padding: '8px 12px', background: '#4f8ef715', border: '1px solid #4f8ef730', borderRadius: '6px', fontSize: '12px', color: 'var(--blue)', fontFamily: 'IBM Plex Mono, monospace' }}>
              {msg}
            </div>
          )}

          <button type="submit" style={{
            padding: '10px', background: 'var(--blue)',
            border: 'none', borderRadius: '6px',
            color: '#fff', fontSize: '13px', fontWeight: 600,
            cursor: 'pointer', fontFamily: 'IBM Plex Sans, sans-serif',
          }}>
            Tambah User
          </button>
        </form>
      </div>
    </div>
  )
}
