'use client'

import { useEffect, useState } from 'react'
import StatusBadge from '@/components/StatusBadge'

interface Project {
  id: number; name: string; slug: string; stack: string; description: string
  url: string; health_url: string; docs_url: string; repo_url: string
  status_override: string; last_status: string; color: string; sort_order: number
}

const COLORS = ['blue','teal','amber','coral','green','purple','gray']
const OVERRIDES = ['auto','up','down','maintenance']
const EMPTY = { name:'', slug:'', description:'', stack:'', url:'', health_url:'', docs_url:'', repo_url:'', color:'blue', sort_order: 99 }

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '8px 10px',
  background: 'var(--bg)', border: '1px solid var(--border)',
  borderRadius: '6px', color: 'var(--text)', fontSize: '13px',
  outline: 'none', fontFamily: 'IBM Plex Mono, monospace',
}
const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: '10px', color: 'var(--text-dim)',
  marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.08em',
  fontFamily: 'IBM Plex Mono, monospace',
}

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<Project | null>(null)
  const [form, setForm] = useState<typeof EMPTY & { id?: number }>(EMPTY)
  const [msg, setMsg] = useState('')
  const [saving, setSaving] = useState(false)

  async function load() {
    const res = await fetch('/api/projects')
    if (res.ok) setProjects(await res.json())
  }

  useEffect(() => { load() }, [])

  function openCreate() {
    setEditing(null)
    setForm(EMPTY)
    setMsg('')
    setModal(true)
  }

  function openEdit(p: Project) {
    setEditing(p)
    setForm({ name: p.name, slug: p.slug, description: p.description ?? '', stack: p.stack ?? '', url: p.url ?? '', health_url: p.health_url ?? '', docs_url: p.docs_url ?? '', repo_url: p.repo_url ?? '', color: p.color, sort_order: p.sort_order })
    setMsg('')
    setModal(true)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setMsg('')

    const res = editing
      ? await fetch(`/api/projects/${editing.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      : await fetch('/api/projects', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })

    setSaving(false)
    if (res.ok) {
      setModal(false)
      load()
    } else {
      const d = await res.json()
      setMsg(d.error ?? 'Error')
    }
  }

  async function handleOverride(id: number, status_override: string) {
    await fetch(`/api/projects/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status_override }) })
    load()
  }

  async function handleDelete(id: number, name: string) {
    if (!confirm(`Hapus "${name}"?`)) return
    await fetch(`/api/projects/${id}`, { method: 'DELETE' })
    load()
  }

  const fields: [string, string, string][] = [
    ['name','Name *','text'], ['slug','Slug *','text'],
    ['stack','Stack','text'], ['description','Description','text'],
    ['url','App URL','text'], ['health_url','Health check URL','text'],
    ['docs_url','Docs URL','text'], ['repo_url','Repo URL','text'],
  ]

  return (
    <div style={{ maxWidth: '900px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '28px' }}>
        <div>
          <div style={{ fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-dim)', fontFamily: 'IBM Plex Mono, monospace', marginBottom: '6px' }}>Admin</div>
          <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 600, color: 'var(--text)' }}>Project management</h1>
        </div>
        <button onClick={openCreate} style={{
          padding: '8px 16px', background: 'var(--blue)', border: 'none',
          borderRadius: '6px', color: '#fff', fontSize: '13px', fontWeight: 600,
          cursor: 'pointer', fontFamily: 'IBM Plex Sans, sans-serif',
        }}>+ Tambah Project</button>
      </div>

      {/* Table */}
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              {['Name','Stack','Status','Override',''].map(h => (
                <th key={h} style={{ textAlign: 'left', padding: '10px 16px', fontSize: '10px', color: 'var(--text-dim)', fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase', fontFamily: 'IBM Plex Mono, monospace' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {projects.map((p, i) => (
              <tr key={p.id} style={{ borderBottom: i < projects.length - 1 ? '1px solid var(--border)' : 'none' }}>
                <td style={{ padding: '12px 16px', color: 'var(--text)', fontWeight: 500 }}>{p.name}</td>
                <td style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '11px', fontFamily: 'IBM Plex Mono, monospace' }}>{p.stack}</td>
                <td style={{ padding: '12px 16px' }}><StatusBadge status={p.last_status} /></td>
                <td style={{ padding: '12px 16px' }}>
                  <select value={p.status_override} onChange={e => handleOverride(p.id, e.target.value)}
                    style={{ ...inputStyle, width: 'auto', padding: '4px 8px', fontSize: '11px' }}>
                    {OVERRIDES.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                </td>
                <td style={{ padding: '12px 16px' }}>
                  <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                    <button onClick={() => openEdit(p)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '11px', color: 'var(--blue)', fontFamily: 'IBM Plex Mono, monospace' }}>
                      edit
                    </button>
                    <button onClick={() => handleDelete(p.id, p.name)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '11px', color: 'var(--coral)', fontFamily: 'IBM Plex Mono, monospace' }}>
                      hapus
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {modal && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 50,
          background: '#00000099', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '24px',
        }} onClick={e => { if (e.target === e.currentTarget) setModal(false) }}>
          <div style={{
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            borderRadius: '10px', padding: '28px', width: '100%', maxWidth: '640px',
            maxHeight: '90vh', overflowY: 'auto',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: 'var(--text)' }}>
                {editing ? `Edit — ${editing.name}` : 'Tambah Project'}
              </h2>
              <button onClick={() => setModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '18px', cursor: 'pointer', lineHeight: 1 }}>×</button>
            </div>

            <form onSubmit={handleSave}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
                {fields.map(([key, label]) => (
                  <div key={key}>
                    <label style={labelStyle}>{label}</label>
                    <input type="text" required={label.includes('*')}
                      value={(form as any)[key]}
                      onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                      style={inputStyle}
                      onFocus={e => e.target.style.borderColor = 'var(--blue)'}
                      onBlur={e => e.target.style.borderColor = 'var(--border)'}
                    />
                  </div>
                ))}
                <div>
                  <label style={labelStyle}>Color</label>
                  <select value={form.color} onChange={e => setForm(f => ({ ...f, color: e.target.value }))} style={inputStyle}>
                    {COLORS.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Sort order</label>
                  <input type="number" value={form.sort_order}
                    onChange={e => setForm(f => ({ ...f, sort_order: Number(e.target.value) }))}
                    style={inputStyle}
                    onFocus={e => e.target.style.borderColor = 'var(--blue)'}
                    onBlur={e => e.target.style.borderColor = 'var(--border)'}
                  />
                </div>
              </div>

              {msg && <div style={{ marginBottom: '14px', padding: '8px 12px', background: '#f05a4015', border: '1px solid #f05a4030', borderRadius: '6px', fontSize: '12px', color: 'var(--coral)', fontFamily: 'IBM Plex Mono, monospace' }}>{msg}</div>}

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setModal(false)} style={{
                  padding: '8px 16px', background: 'none',
                  border: '1px solid var(--border)', borderRadius: '6px',
                  color: 'var(--text-muted)', fontSize: '13px', cursor: 'pointer',
                }}>Batal</button>
                <button type="submit" disabled={saving} style={{
                  padding: '8px 20px', background: 'var(--blue)',
                  border: 'none', borderRadius: '6px',
                  color: '#fff', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
                  opacity: saving ? 0.6 : 1,
                }}>
                  {saving ? 'Menyimpan...' : editing ? 'Simpan' : 'Tambah'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
