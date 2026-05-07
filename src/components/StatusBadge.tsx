const MAP: Record<string, { label: string; color: string; bg: string; dot: string }> = {
  up:          { label: 'UP',          color: '#5bbf4e', bg: '#5bbf4e15', dot: '#5bbf4e' },
  down:        { label: 'DOWN',        color: '#f05a40', bg: '#f05a4015', dot: '#f05a40' },
  unknown:     { label: 'UNKNOWN',     color: '#7a8099', bg: '#7a809915', dot: '#7a8099' },
  maintenance: { label: 'MAINT',       color: '#f5a623', bg: '#f5a62315', dot: '#f5a623' },
}

export default function StatusBadge({ status }: { status: string }) {
  const s = MAP[status] ?? MAP.unknown
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '5px',
      fontSize: '10px', fontWeight: 600, letterSpacing: '0.08em',
      fontFamily: 'IBM Plex Mono, monospace',
      color: s.color, background: s.bg,
      padding: '2px 7px', borderRadius: '4px',
      border: `1px solid ${s.color}30`,
    }}>
      <span style={{
        width: '5px', height: '5px', borderRadius: '50%',
        background: s.dot,
        boxShadow: status === 'up' ? `0 0 6px ${s.dot}` : 'none',
        animation: status === 'up' ? 'pulse 2s infinite' : 'none',
      }} />
      {s.label}
    </span>
  )
}
