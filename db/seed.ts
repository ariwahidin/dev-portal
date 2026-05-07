import Database from 'better-sqlite3'
import bcrypt from 'bcryptjs'
import path from 'path'
import fs from 'fs'

const dbPath = path.join(process.cwd(), 'portal.db')
const schema = fs.readFileSync(path.join(process.cwd(), 'db/schema.sql'), 'utf-8')

const db = new Database(dbPath)
db.exec(schema)

// Seed admin user
const adminHash = bcrypt.hashSync('admin123', 10)
db.prepare(`INSERT OR IGNORE INTO users (username, password_hash, role) VALUES (?, ?, ?)`)
  .run('admin', adminHash, 'admin')

const viewerHash = bcrypt.hashSync('viewer123', 10)
db.prepare(`INSERT OR IGNORE INTO users (username, password_hash, role) VALUES (?, ?, ?)`)
  .run('viewer', viewerHash, 'viewer')

// Seed projects
const projects = [
  {
    name: 'WMS',
    slug: 'wms',
    description: 'Warehouse Management System — inbound, picking, packing, dispatch',
    stack: 'Go · Next.js · SQL Server',
    url: 'http://localhost:3001',
    health_url: 'http://localhost:3001/api/health',
    docs_url: '',
    repo_url: '',
    color: 'blue',
    sort_order: 1,
  },
  {
    name: 'TMSBilling',
    slug: 'tmsbilling',
    description: 'Transportation billing — POD, proforma invoice, lead time',
    stack: 'ASP.NET Core · SQL Server',
    url: 'http://localhost:5000',
    health_url: 'http://localhost:5000/health',
    docs_url: '',
    repo_url: '',
    color: 'teal',
    sort_order: 2,
  },
  {
    name: 'CDMS',
    slug: 'cdms',
    description: 'Container Depot Management — invoice, crane jobs, storage tariff',
    stack: 'ASP.NET Core · MySQL',
    url: 'http://localhost:5001',
    health_url: 'http://localhost:5001/health',
    docs_url: '',
    repo_url: '',
    color: 'amber',
    sort_order: 3,
  },
  {
    name: 'DataBridge',
    slug: 'databridge',
    description: 'Data mirroring — SQL, FTP, SFTP, REST, Excel, CSV',
    stack: 'ASP.NET Core · Quartz.NET',
    url: 'http://localhost:5002',
    health_url: 'http://localhost:5002/health',
    docs_url: '',
    repo_url: '',
    color: 'coral',
    sort_order: 4,
  },
  {
    name: 'BTC Alert',
    slug: 'btc-alert',
    description: 'Bitcoin price monitor — Telegram alerts, multi-user',
    stack: 'Go · SQLite · Telegram Bot',
    url: 'http://localhost:3002',
    health_url: 'http://localhost:3002/api/health',
    docs_url: '',
    repo_url: '',
    color: 'green',
    sort_order: 5,
  },
]

const insert = db.prepare(`
  INSERT OR IGNORE INTO projects (name, slug, description, stack, url, health_url, docs_url, repo_url, color, sort_order)
  VALUES (@name, @slug, @description, @stack, @url, @health_url, @docs_url, @repo_url, @color, @sort_order)
`)
for (const p of projects) insert.run(p)

console.log('Seed done.')
console.log('  admin / admin123')
console.log('  viewer / viewer123')
db.close()
