import { subDays, subMonths, format, subHours, subMinutes } from "date-fns"
import type {
  Transaction,
  User,
  ActivityItem,
  DailyAnalytics,
  PageAnalytics,
  TrafficSource,
  DonutSegment,
  Build,
  BuildStatus,
  ServiceType,
  DeploymentData,
  ServiceFailure,
  FlakyTest,
  EnvironmentHealth,
} from "@/types"

// ─── Seeded random for reproducibility ────────────────────────────────────────

function seededRng(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807 + 0) % 2147483647
    return (s - 1) / 2147483646
  }
}

const rng = seededRng(42)
const rand = (min: number, max: number) => Math.floor(rng() * (max - min + 1)) + min
const randFloat = (min: number, max: number) => Number((rng() * (max - min) + min).toFixed(2))
const pick = <T>(arr: T[]): T => arr[rand(0, arr.length - 1)]

// ─── Revenue time series (12 months) ──────────────────────────────────────────

export function generateRevenueData() {
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ]
  const baseRevenue = [28000, 32000, 27500, 35000, 41000, 38500, 44000, 47500, 43000, 52000, 58000, 63000]
  const baseExpenses = [18000, 21000, 19500, 22000, 26000, 24000, 27500, 29000, 26000, 31000, 34000, 37000]
  return months.map((month, i) => ({
    date: month,
    revenue: baseRevenue[i] + rand(-1500, 1500),
    expenses: baseExpenses[i] + rand(-800, 800),
    profit: baseRevenue[i] - baseExpenses[i] + rand(-500, 500),
  }))
}

// ─── Daily analytics (30 days) ────────────────────────────────────────────────

export function generateDailyAnalytics(): DailyAnalytics[] {
  return Array.from({ length: 30 }, (_, i) => {
    const date = subDays(new Date(), 29 - i)
    const base = 3200 + i * 180
    return {
      date: format(date, "MMM d"),
      pageViews: base + rand(-400, 600),
      uniqueVisitors: Math.floor((base + rand(-400, 600)) * 0.68),
      sessions: Math.floor((base + rand(-400, 600)) * 0.82),
      bounceRate: randFloat(32, 58),
    }
  })
}

// ─── Donut chart — revenue by category ───────────────────────────────────────

export const REVENUE_BY_CATEGORY: DonutSegment[] = [
  { name: "SaaS Subscriptions", value: 54230, color: "#3b82f6" },
  { name: "Professional Services", value: 23870, color: "#10b981" },
  { name: "Marketplace", value: 14560, color: "#f59e0b" },
  { name: "Add-ons & Upgrades", value: 8940, color: "#8b5cf6" },
  { name: "Other", value: 3420, color: "#06b6d4" },
]

// ─── Transactions ─────────────────────────────────────────────────────────────

const CUSTOMERS = [
  { name: "Acme Corporation", email: "billing@acme.io" },
  { name: "Globex Systems", email: "finance@globex.com" },
  { name: "Initech LLC", email: "accounts@initech.co" },
  { name: "Umbrella Corp", email: "payments@umbrella.dev" },
  { name: "Weyland-Yutani", email: "ar@weyland.tech" },
  { name: "Oscorp Industries", email: "billing@oscorp.io" },
  { name: "Stark Enterprises", email: "ap@stark.com" },
  { name: "Wayne Enterprises", email: "finance@wayne.co" },
  { name: "Cyberdyne Systems", email: "billing@cyberdyne.ai" },
  { name: "Tyrell Corporation", email: "accounts@tyrell.io" },
  { name: "Soylent Corp", email: "billing@soylent.dev" },
  { name: "Nakatomi Trading", email: "finance@nakatomi.jp" },
  { name: "Rekall Industries", email: "ar@rekall.io" },
  { name: "Vandelay Industries", email: "billing@vandelay.com" },
  { name: "Dunder Mifflin", email: "accounts@dundermifflin.co" },
]

const DESCRIPTIONS = [
  "Enterprise Annual License",
  "Professional Seat × 12",
  "Infrastructure Top-up",
  "API Overage Charges",
  "Custom Integration Package",
  "Support Tier Upgrade",
  "White-label License",
  "Onboarding & Setup",
  "Analytics Pro Module",
  "Security Compliance Add-on",
  "SSO Configuration",
  "Data Export Tokens",
  "Priority Support Bundle",
  "Team Workspace (50 seats)",
  "Marketplace Commission",
]

const CATEGORIES: Transaction["category"][] = [
  "software", "software", "infrastructure", "marketing",
  "design", "consulting", "other",
]
const STATUSES: Transaction["status"][] = [
  "completed", "completed", "completed", "pending", "failed", "refunded",
]
const METHODS: Transaction["method"][] = ["card", "wire", "ach", "card", "card"]

export function generateTransactions(count = 50): Transaction[] {
  return Array.from({ length: count }, (_, i) => {
    const customer = pick(CUSTOMERS)
    const daysAgo = rand(0, 60)
    return {
      id: `TXN-${String(10000 + i).padStart(6, "0")}`,
      date: format(subDays(new Date(), daysAgo), "yyyy-MM-dd"),
      description: pick(DESCRIPTIONS),
      amount: randFloat(299, 24999),
      status: pick(STATUSES),
      category: pick(CATEGORIES),
      customer: customer.name,
      customerEmail: customer.email,
      method: pick(METHODS),
    }
  })
}

// ─── Users ────────────────────────────────────────────────────────────────────

const FIRST_NAMES = [
  "Alex", "Jordan", "Taylor", "Morgan", "Casey", "Riley", "Quinn", "Blake",
  "Avery", "Cameron", "Sage", "Devon", "Kendall", "Skyler", "Peyton",
  "Harper", "Finley", "Rowan", "Phoenix", "River",
]
const LAST_NAMES = [
  "Chen", "Park", "Williams", "Johnson", "Martinez", "Thompson", "Garcia",
  "Anderson", "Wilson", "Moore", "Taylor", "Jackson", "White", "Harris",
  "Clark", "Lewis", "Robinson", "Walker", "Hall", "Allen",
]
const DOMAINS = ["acme.io", "globex.com", "initech.co", "stark.com", "wayne.co"]
const ROLES: User["role"][] = ["admin", "editor", "viewer", "billing"]
const STATUSES_USER: User["status"][] = ["active", "active", "active", "inactive", "pending"]
const PLANS: User["plan"][] = ["starter", "pro", "pro", "enterprise"]

export function generateUsers(count = 30): User[] {
  return Array.from({ length: count }, (_, i) => {
    const first = pick(FIRST_NAMES)
    const last = pick(LAST_NAMES)
    const domain = pick(DOMAINS)
    return {
      id: `USR-${String(1000 + i).padStart(5, "0")}`,
      name: `${first} ${last}`,
      email: `${first.toLowerCase()}.${last.toLowerCase()}@${domain}`,
      role: pick(ROLES),
      status: pick(STATUSES_USER),
      joinedAt: format(subMonths(new Date(), rand(1, 24)), "yyyy-MM-dd"),
      lastSeen: format(subHours(new Date(), rand(0, 168)), "yyyy-MM-dd'T'HH:mm:ss"),
      plan: pick(PLANS),
      revenue: randFloat(500, 48000),
    }
  })
}

// ─── Activity Feed ────────────────────────────────────────────────────────────

export function generateActivityFeed(count = 12): ActivityItem[] {
  const events: Array<{
    type: ActivityItem["type"]
    title: string
    desc: string
  }> = [
    { type: "user_signup", title: "New user registered", desc: "alex.chen@acme.io joined Pro plan" },
    { type: "purchase", title: "New purchase", desc: "Globex Systems upgraded to Enterprise — $12,400/yr" },
    { type: "plan_upgrade", title: "Plan upgraded", desc: "Initech LLC moved from Starter → Pro" },
    { type: "refund", title: "Refund processed", desc: "$2,399 refunded to Oscorp Industries" },
    { type: "deploy", title: "Deployment succeeded", desc: "v4.2.1 deployed to production — 0 errors" },
    { type: "alert", title: "Anomaly detected", desc: "Unusual login from IP 185.220.x.x — blocked" },
    { type: "purchase", title: "New purchase", desc: "Weyland-Yutani signed Enterprise — $48,000/yr" },
    { type: "export", title: "Data exported", desc: "Full transaction export by billing@wayne.co" },
    { type: "user_signup", title: "New user registered", desc: "morgan.taylor@cyberdyne.ai joined Starter" },
    { type: "plan_upgrade", title: "Plan upgraded", desc: "Nakatomi Trading upgraded to Enterprise" },
    { type: "comment", title: "Support ticket resolved", desc: "Ticket #8842 closed — API latency issue" },
    { type: "plan_downgrade", title: "Plan downgraded", desc: "Rekall Industries moved to Starter plan" },
  ]

  return events.slice(0, count).map((e, i) => ({
    id: `ACT-${i + 1}`,
    type: e.type,
    title: e.title,
    description: e.desc,
    timestamp: format(subMinutes(new Date(), i * 18 + rand(2, 15)), "yyyy-MM-dd'T'HH:mm:ss"),
    user: {
      name: `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
    },
  }))
}

// ─── Page analytics ──────────────────────────────────────────────────────────

export const PAGE_ANALYTICS: PageAnalytics[] = [
  { path: "/dashboard", title: "Dashboard Overview", views: 24830, uniqueVisitors: 18420, avgDuration: 287, bounceRate: 22.4, change: 12.3 },
  { path: "/analytics", title: "Analytics", views: 18640, uniqueVisitors: 14290, avgDuration: 342, bounceRate: 18.7, change: 28.1 },
  { path: "/settings", title: "Settings", views: 12310, uniqueVisitors: 9840, avgDuration: 198, bounceRate: 31.2, change: -4.3 },
  { path: "/users", title: "User Management", views: 9870, uniqueVisitors: 7620, avgDuration: 412, bounceRate: 15.8, change: 18.9 },
  { path: "/billing", title: "Billing & Plans", views: 7430, uniqueVisitors: 5890, avgDuration: 264, bounceRate: 27.3, change: 6.4 },
  { path: "/reports", title: "Reports", views: 5820, uniqueVisitors: 4710, avgDuration: 518, bounceRate: 11.2, change: 41.7 },
  { path: "/integrations", title: "Integrations", views: 4290, uniqueVisitors: 3480, avgDuration: 334, bounceRate: 24.6, change: 15.2 },
  { path: "/api-keys", title: "API Keys", views: 3140, uniqueVisitors: 2820, avgDuration: 156, bounceRate: 38.9, change: -9.1 },
]

// ─── Traffic sources ──────────────────────────────────────────────────────────

export const TRAFFIC_SOURCES: TrafficSource[] = [
  { source: "Organic Search", visitors: 38420, percentage: 42.3, change: 18.4 },
  { source: "Direct", visitors: 21840, percentage: 24.1, change: 7.2 },
  { source: "Referral", visitors: 14290, percentage: 15.7, change: 32.8 },
  { source: "Social Media", visitors: 9870, percentage: 10.9, change: -3.4 },
  { source: "Email Campaign", visitors: 4680, percentage: 5.2, change: 22.1 },
  { source: "Paid Search", visitors: 1760, percentage: 1.9, change: -11.7 },
]

// ─── Top pages by views (bar chart) ──────────────────────────────────────────

export function generateTopPagesBarData() {
  return PAGE_ANALYTICS.slice(0, 6).map((p) => ({
    page: p.title.replace(" Overview", "").replace(" Management", ""),
    views: p.views,
    visitors: p.uniqueVisitors,
  }))
}

// ─── CI/CD Pipeline Data ─────────────────────────────────────────────────────

const REPOSITORIES = [
  "forge-frontend",
  "forge-api",
  "auth-service",
  "payment-service",
  "notification-service",
  "admin-dashboard",
  "mobile-app",
  "data-pipeline",
  "analytics-service",
  "infrastructure",
]

const BRANCHES = [
  "main", "main", "main", "main", "main", "main",
  "feat/auth-v2", "feat/payment-gateway", "feat/user-dashboard",
  "fix/memory-leak", "fix/rate-limiting", "hotfix/security-patch",
  "release/v2.1.0", "develop", "develop"
]

const DEVELOPERS = [
  "alex.chen", "jordan.smith", "taylor.davis", "morgan.wilson",
  "casey.johnson", "riley.brown", "quinn.anderson", "blake.taylor",
  "avery.martinez", "cameron.white"
]

const SERVICE_TYPES: ServiceType[] = ["frontend", "backend", "api", "database", "infrastructure"]

const BUILD_STATUSES: BuildStatus[] = [
  "success", "success", "success", "success", "success", "success", "success",
  "failed", "running", "cancelled", "pending"
]

const COMMIT_MESSAGES = [
  "fix: resolve authentication timeout issue",
  "feat: add new payment gateway integration",
  "chore: update dependencies to latest versions",
  "fix: prevent race condition in user signup",
  "feat: implement real-time notifications",
  "refactor: optimize database queries for performance",
  "fix: handle edge case in rate limiting",
  "feat: add support for multi-factor authentication",
  "fix: correct timezone handling in reports",
  "chore: improve error logging and monitoring",
  "feat: enhance dashboard analytics",
  "fix: resolve memory leak in background jobs",
]

export function generateBuilds(count = 50): Build[] {
  return Array.from({ length: count }, (_, i) => {
    const status = pick(BUILD_STATUSES)
    const repo = pick(REPOSITORIES)
    const branch = pick(BRANCHES)
    const serviceType = pick(SERVICE_TYPES)
    const duration = status === "success" ? rand(3, 25) : status === "failed" ? rand(1, 45) : rand(5, 30)
    const coverage = status === "success" ? randFloat(75, 95) : randFloat(45, 85)

    return {
      id: `BLD-${String(10000 + i).padStart(6, "0")}`,
      number: 10000 + i,
      branch,
      service: repo,
      serviceType,
      status,
      duration,
      coverage,
      triggeredBy: pick(DEVELOPERS),
      timestamp: format(subMinutes(new Date(), i * 8 + rand(1, 120)), "yyyy-MM-dd'T'HH:mm:ss"),
      repository: repo,
      commitSha: Math.random().toString(36).substring(2, 9),
      commitMessage: pick(COMMIT_MESSAGES),
    }
  }).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
}

export function generateBuildSuccessData() {
  return Array.from({ length: 30 }, (_, i) => {
    const date = subDays(new Date(), 29 - i)
    const total = rand(15, 35)
    const failed = rand(0, Math.max(1, Math.floor(total * 0.15)))
    const success = total - failed
    const success_rate = (success / total) * 100

    return {
      date: format(date, "MMM d"),
      success: success,
      failed: failed,
      success_rate: Number(success_rate.toFixed(1))
    }
  })
}

export function generateDeploymentFrequencyData(): DeploymentData[] {
  return Array.from({ length: 30 }, (_, i) => {
    const date = subDays(new Date(), 29 - i)
    const deployments = rand(2, 8)
    const rollbacks = rand(0, Math.max(1, Math.floor(deployments * 0.1)))

    return {
      date: format(date, "MMM d"),
      deployments,
      rollbacks,
      success_rate: Number(((deployments - rollbacks) / deployments * 100).toFixed(1))
    }
  })
}

export const BUILDS_BY_STATUS: ServiceFailure[] = [
  { name: "Passed", value: 38, color: "#10b981" },
  { name: "Failed", value: 6, color: "#ef4444" },
  { name: "Running", value: 3, color: "#3b82f6" },
  { name: "Cancelled", value: 2, color: "#6b7280" },
]

export const SERVICE_FAILURES: ServiceFailure[] = [
  { name: "Frontend", value: 3, color: "#ef4444" },
  { name: "API Gateway", value: 5, color: "#f97316" },
  { name: "Database", value: 2, color: "#eab308" },
  { name: "Auth Service", value: 4, color: "#a855f7" },
  { name: "Infrastructure", value: 1, color: "#06b6d4" },
]

export function generateCICDActivityFeed(count = 12): ActivityItem[] {
  const events: Array<{
    type: ActivityItem["type"]
    title: string
    desc: string
  }> = [
    { type: "build_completed", title: "Build completed", desc: "forge-frontend #10047 passed in 8m 42s" },
    { type: "deployment", title: "Deployed to production", desc: "auth-service v2.1.3 deployed successfully" },
    { type: "build_failed", title: "Build failed", desc: "payment-service #10046 failed - test coverage below 80%" },
    { type: "rollback", title: "Rollback initiated", desc: "notification-service rolled back due to high error rate" },
    { type: "build_started", title: "Build started", desc: "admin-dashboard #10048 triggered by alex.chen" },
    { type: "test_failure", title: "Test failure detected", desc: "Flaky test in analytics-service integration suite" },
    { type: "deployment", title: "Staging deployed", desc: "forge-api v3.2.1 deployed to staging environment" },
    { type: "build_completed", title: "Build completed", desc: "mobile-app #10045 passed in 12m 18s" },
    { type: "alert", title: "High build queue", desc: "7 builds waiting in queue - consider scaling runners" },
    { type: "build_failed", title: "Build failed", desc: "data-pipeline #10044 failed - dependency conflict" },
    { type: "deployment", title: "Hotfix deployed", desc: "security patch v1.8.2 deployed to all environments" },
    { type: "build_started", title: "Build started", desc: "infrastructure #10049 triggered by jordan.smith" },
  ]

  return events.slice(0, count).map((e, i) => ({
    id: `CI-ACT-${i + 1}`,
    type: e.type,
    title: e.title,
    description: e.desc,
    timestamp: format(subMinutes(new Date(), i * 12 + rand(1, 8)), "yyyy-MM-dd'T'HH:mm:ss"),
    user: {
      name: pick(DEVELOPERS).replace(".", " ").replace(/\b\w/g, l => l.toUpperCase()),
    },
  }))
}

// ─── Additional CI/CD Analytics Data ─────────────────────────────────────────

export function generateBuildDurationData() {
  return Array.from({ length: 30 }, (_, i) => {
    const date = subDays(new Date(), 29 - i)
    const avgDuration = 12 + Math.sin(i * 0.2) * 3 + rand(-2, 2)
    const p95Duration = avgDuration + rand(8, 15)

    return {
      date: format(date, "MMM d"),
      avg_duration: Number(Math.max(5, avgDuration).toFixed(1)),
      p95_duration: Number(Math.max(avgDuration + 5, p95Duration).toFixed(1)),
      builds_count: rand(12, 25)
    }
  })
}

export function generateFlakyTests(): FlakyTest[] {
  const tests = [
    "UserAuth.testLoginTimeout",
    "PaymentGateway.testConcurrentTransactions",
    "NotificationService.testEmailDelivery",
    "AnalyticsEngine.testDataAggregation",
    "SearchAPI.testQueryPerformance",
    "FileUpload.testLargeFileHandling",
    "CacheService.testEvictionPolicy",
    "DatabaseMigration.testSchemaUpdate",
  ]

  const services = ["auth-service", "payment-service", "notification-service", "analytics-service", "search-api", "file-service", "cache-service", "database"]

  return tests.map((test, i) => ({
    test_name: test,
    service: services[i % services.length],
    failure_rate: randFloat(15, 45),
    failures_last_week: rand(3, 12),
    avg_duration: randFloat(2.5, 8.2),
    last_failure: format(subHours(new Date(), rand(2, 48)), "yyyy-MM-dd'T'HH:mm:ss")
  }))
}

export function generateEnvironmentHealth(): EnvironmentHealth[] {
  return [
    {
      environment: "Production",
      status: "healthy",
      uptime: 99.8,
      cpu_usage: randFloat(35, 55),
      memory_usage: randFloat(45, 65),
      response_time: randFloat(120, 180),
      last_deployment: format(subHours(new Date(), rand(6, 24)), "yyyy-MM-dd'T'HH:mm:ss"),
      services_running: 12,
      services_total: 12
    },
    {
      environment: "Staging",
      status: "warning",
      uptime: 98.4,
      cpu_usage: randFloat(60, 75),
      memory_usage: randFloat(70, 85),
      response_time: randFloat(200, 300),
      last_deployment: format(subHours(new Date(), rand(1, 8)), "yyyy-MM-dd'T'HH:mm:ss"),
      services_running: 11,
      services_total: 12
    },
    {
      environment: "Development",
      status: "healthy",
      uptime: 95.2,
      cpu_usage: randFloat(25, 45),
      memory_usage: randFloat(35, 55),
      response_time: randFloat(180, 250),
      last_deployment: format(subMinutes(new Date(), rand(15, 120)), "yyyy-MM-dd'T'HH:mm:ss"),
      services_running: 10,
      services_total: 10
    },
    {
      environment: "Testing",
      status: "healthy",
      uptime: 97.1,
      cpu_usage: randFloat(15, 35),
      memory_usage: randFloat(25, 45),
      response_time: randFloat(150, 220),
      last_deployment: format(subHours(new Date(), rand(2, 12)), "yyyy-MM-dd'T'HH:mm:ss"),
      services_running: 8,
      services_total: 8
    }
  ]
}
