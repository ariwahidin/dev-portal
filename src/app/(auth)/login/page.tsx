'use client'

import { signIn } from 'next-auth/react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const router = useRouter()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const fd = new FormData(e.currentTarget)
    const result = await signIn('credentials', {
      username: fd.get('username'),
      password: fd.get('password'),
      redirect: false,
    })
    if (result?.error) {
      setError('Username atau password salah.')
      setLoading(false)
    } else {
      router.push('/')
    }
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg)',
    }}>
      {/* Grid lines bg */}
      <div style={{
        position: 'fixed', inset: 0, pointerEvents: 'none',
        backgroundImage: 'linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
        opacity: 0.4,
      }} />

      <div style={{
        position: 'relative',
        width: '360px',
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: '12px',
        padding: '36px',
      }}>
        {/* Header */}
        <div style={{ marginBottom: '28px' }}>
          <div style={{
            fontSize: '10px', letterSpacing: '0.15em', textTransform: 'uppercase',
            color: 'var(--blue)', fontFamily: 'IBM Plex Mono, monospace',
            marginBottom: '8px',
          }}>
            ◈ DEV PORTAL
          </div>
          <h1 style={{ margin: 0, fontSize: '20px', fontWeight: 600, color: 'var(--text)' }}>
            Sign in
          </h1>
          <p style={{ margin: '6px 0 0', fontSize: '13px', color: 'var(--text-muted)' }}>
            Internal access only
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Username */}
          <div style={{ marginBottom: '14px' }}>
            <label style={{
              display: 'block', fontSize: '11px',
              color: 'var(--text-dim)', marginBottom: '6px',
              textTransform: 'uppercase', letterSpacing: '0.08em',
              fontFamily: 'IBM Plex Mono, monospace',
            }}>Username</label>
            <input
              name="username"
              type="text"
              required
              autoFocus
              style={{
                width: '100%', padding: '10px 12px',
                background: 'var(--bg)',
                border: '1px solid var(--border)',
                borderRadius: '6px',
                color: 'var(--text)', fontSize: '14px',
                outline: 'none', fontFamily: 'IBM Plex Mono, monospace',
              }}
              onFocus={e => e.target.style.borderColor = 'var(--blue)'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
            />
          </div>

          {/* Password */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block', fontSize: '11px',
              color: 'var(--text-dim)', marginBottom: '6px',
              textTransform: 'uppercase', letterSpacing: '0.08em',
              fontFamily: 'IBM Plex Mono, monospace',
            }}>Password</label>
            <input
              name="password"
              type="password"
              required
              style={{
                width: '100%', padding: '10px 12px',
                background: 'var(--bg)',
                border: '1px solid var(--border)',
                borderRadius: '6px',
                color: 'var(--text)', fontSize: '14px',
                outline: 'none', fontFamily: 'IBM Plex Mono, monospace',
              }}
              onFocus={e => e.target.style.borderColor = 'var(--blue)'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
            />
          </div>

          {error && (
            <div style={{
              marginBottom: '14px', padding: '10px 12px',
              background: '#f05a4015', border: '1px solid #f05a4030',
              borderRadius: '6px', fontSize: '12px', color: '#f05a40',
            }}>{error}</div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%', padding: '11px',
              background: loading ? 'var(--bg-hover)' : 'var(--blue)',
              border: 'none', borderRadius: '6px',
              color: loading ? 'var(--text-muted)' : '#fff',
              fontSize: '13px', fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer',
              letterSpacing: '0.04em',
              transition: 'background 0.15s',
            }}
          >
            {loading ? 'Signing in...' : 'Sign in →'}
          </button>
        </form>
      </div>
    </div>
  )
}
