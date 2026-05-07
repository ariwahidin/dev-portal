'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'

interface Props { role: string; username: string }

export default function Sidebar({ role, username }: Props) {
  const path = usePathname()

  const link = (href: string, label: string, icon: string) => {
    const active = path === href
    return (
      <Link href={href} style={{
        display: 'flex', alignItems: 'center', gap: '10px',
        padding: '8px 12px', borderRadius: '6px',
        fontSize: '13px', fontWeight: active ? 500 : 400,
        background: active ? 'var(--bg-hover)' : 'transparent',
        color: active ? 'var(--text)' : 'var(--text-muted)',
        borderLeft: active ? '2px solid var(--blue)' : '2px solid transparent',
        transition: 'all 0.15s',
        textDecoration: 'none',
      }}>
        <span style={{ fontSize: '15px', opacity: 0.8 }}>{icon}</span>
        {label}
      </Link>
    )
  }

  return (
    <aside style={{
      width: '220px', flexShrink: 0,
      background: 'var(--bg-card)',
      borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column',
      minHeight: '100vh',
    }}>
      {/* Logo */}
      <div style={{
        padding: '20px 16px',
        borderBottom: '1px solid var(--border)',
      }}>
        <div style={{
          fontSize: '11px', fontWeight: 600, letterSpacing: '0.12em',
          color: 'var(--text-dim)', textTransform: 'uppercase',
          fontFamily: 'IBM Plex Mono, monospace',
        }}>
          DEV PORTAL
        </div>
        <div style={{
          marginTop: '4px', fontSize: '13px',
          color: 'var(--text-muted)',
        }}>
          {username}
          {role === 'admin' && (
            <span style={{
              marginLeft: '6px', fontSize: '10px',
              background: '#4f8ef720', color: 'var(--blue)',
              padding: '1px 5px', borderRadius: '3px',
              fontFamily: 'IBM Plex Mono, monospace',
            }}>admin</span>
          )}
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '12px 8px' }}>
        <div style={{ marginBottom: '4px', padding: '6px 12px', fontSize: '10px', letterSpacing: '0.1em', color: 'var(--text-dim)', textTransform: 'uppercase' }}>
          Main
        </div>
        {link('/', 'Dashboard', '⬛')}

        {role === 'admin' && (
          <>
            <div style={{ marginTop: '16px', marginBottom: '4px', padding: '6px 12px', fontSize: '10px', letterSpacing: '0.1em', color: 'var(--text-dim)', textTransform: 'uppercase' }}>
              Admin
            </div>
            {link('/admin/projects', 'Projects', '◈')}
            {link('/admin/users', 'Users', '◉')}
          </>
        )}
      </nav>

      {/* Footer */}
      <div style={{ padding: '12px 8px', borderTop: '1px solid var(--border)' }}>
        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          style={{
            width: '100%', textAlign: 'left',
            padding: '8px 12px', border: 'none',
            background: 'transparent', cursor: 'pointer',
            fontSize: '13px', color: 'var(--text-muted)',
            borderRadius: '6px',
          }}
          onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-hover)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
        >
          ↩ Logout
        </button>
      </div>
    </aside>
  )
}
