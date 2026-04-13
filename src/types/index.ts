// ─── Navigation ──────────────────────────────────────────────────────────────

export interface NavItem {
  title: string
  href: string
  icon?: string
  badge?: string | number
  disabled?: boolean
  external?: boolean
}

export interface NavGroup {
  title?: string
  items: NavItem[]
}

// ─── KPI / Stats ─────────────────────────────────────────────────────────────

export interface StatCard {
  id: string
  title: string
  value: string
  rawValue: number
  change: number
  changeLabel: string
  icon: string
  trend: "up" | "down" | "neutral"
  sparkline: number[]
  prefix?: string
  suffix?: string
}

// ─── Charts ──────────────────────────────────────────────────────────────────

export interface ChartDataPoint {
  date: string
  [key: string]: string | number
}

export interface DonutSegment {
  name: string
  value: number
  color: string
}

// ─── Transactions ────────────────────────────────────────────────────────────

export type TransactionStatus = "completed" | "pending" | "failed" | "refunded"
export type TransactionCategory =
  | "software"
  | "marketing"
  | "infrastructure"
  | "design"
  | "consulting"
  | "other"

export interface Transaction {
  id: string
  date: string
  description: string
  amount: number
  status: TransactionStatus
  category: TransactionCategory
  customer: string
  customerEmail: string
  method: "card" | "wire" | "ach" | "crypto"
}

// ─── Users ────────────────────────────────────────────────────────────────────

export type UserRole = "admin" | "editor" | "viewer" | "billing"
export type UserStatus = "active" | "inactive" | "pending" | "suspended"

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  status: UserStatus
  avatar?: string
  joinedAt: string
  lastSeen: string
  plan: "starter" | "pro" | "enterprise"
  revenue: number
}

// ─── Analytics ───────────────────────────────────────────────────────────────

export interface PageAnalytics extends Record<string, string | number> {
  path: string
  title: string
  views: number
  uniqueVisitors: number
  avgDuration: number
  bounceRate: number
  change: number
}

export interface TrafficSource {
  source: string
  visitors: number
  percentage: number
  change: number
}

export interface DailyAnalytics extends Record<string, string | number> {
  date: string
  pageViews: number
  uniqueVisitors: number
  sessions: number
  bounceRate: number
}

// ─── CI/CD Pipeline Types ────────────────────────────────────────────────────

export type BuildStatus = "success" | "failed" | "running" | "cancelled" | "pending"
export type ServiceType = "frontend" | "backend" | "api" | "database" | "infrastructure"

export interface Build {
  id: string
  number: number
  branch: string
  service: string
  serviceType: ServiceType
  status: BuildStatus
  duration: number // in minutes
  coverage: number // percentage
  triggeredBy: string
  timestamp: string
  repository: string
  commitSha: string
  commitMessage: string
}

export interface DeploymentData extends Record<string, string | number> {
  date: string
  deployments: number
  rollbacks: number
  success_rate: number
}

export interface ServiceFailure {
  name: string
  value: number
  color: string
}

export interface FlakyTest {
  test_name: string
  service: string
  failure_rate: number
  failures_last_week: number
  avg_duration: number
  last_failure: string
}

export interface EnvironmentHealth {
  environment: string
  status: "healthy" | "warning" | "critical"
  uptime: number
  cpu_usage: number
  memory_usage: number
  response_time: number
  last_deployment: string
  services_running: number
  services_total: number
}

// ─── Activity Feed ────────────────────────────────────────────────────────────

export type ActivityType =
  | "user_signup"
  | "purchase"
  | "refund"
  | "plan_upgrade"
  | "plan_downgrade"
  | "export"
  | "alert"
  | "deploy"
  | "comment"
  | "build_started"
  | "build_completed"
  | "build_failed"
  | "deployment"
  | "rollback"
  | "test_failure"

export interface ActivityItem {
  id: string
  type: ActivityType
  title: string
  description: string
  timestamp: string
  user?: {
    name: string
    avatar?: string
  }
  metadata?: Record<string, string | number>
}

// ─── Global App State ─────────────────────────────────────────────────────────

export interface AppState {
  sidebarCollapsed: boolean
  setSidebarCollapsed: (collapsed: boolean) => void
  toggleSidebar: () => void
  commandMenuOpen: boolean
  setCommandMenuOpen: (open: boolean) => void
}
