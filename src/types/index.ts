export type Role = 'admin' | 'viewer'

export interface User {
  id: number
  username: string
  role: Role
  created_at: string
}

export interface Project {
  id: number
  name: string
  slug: string
  description: string | null
  stack: string | null
  url: string | null
  health_url: string | null
  docs_url: string | null
  repo_url: string | null
  status_override: 'auto' | 'up' | 'down' | 'maintenance'
  color: string
  sort_order: number
  created_at: string
  updated_at: string
}

export interface HealthLog {
  id: number
  project_id: number
  status: 'up' | 'down' | 'unknown'
  latency_ms: number | null
  http_code: number | null
  checked_at: string
}

export interface ProjectWithHealth extends Project {
  last_status: 'up' | 'down' | 'unknown' | 'maintenance'
  last_latency_ms: number | null
  last_checked_at: string | null
}
