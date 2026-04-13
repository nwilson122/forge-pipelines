"use client"

import { useMemo } from "react"
import type { ColumnDef } from "@tanstack/react-table"
import { PageHeader } from "@/components/shared/page-header"
import { LineChart } from "@/components/charts/line-chart"
import { DataTable } from "@/components/data/data-table"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { TrendingUp, TrendingDown, Clock, AlertTriangle, CheckCircle, Server, Minus } from "lucide-react"
import {
  generateDeploymentFrequencyData,
  generateBuildDurationData,
  generateFlakyTests,
  generateEnvironmentHealth,
} from "@/lib/mock-data"
import { formatNumber, formatPercent, formatRelativeTime } from "@/lib/utils"
import type { FlakyTest, EnvironmentHealth } from "@/types"
import { cn } from "@/lib/utils"
import { CHART_HEX } from "@/lib/chart-config"

// ─── Flaky Tests Table Columns ───────────────────────────────────────────────

const flakyTestColumns: ColumnDef<FlakyTest>[] = [
  {
    accessorKey: "test_name",
    header: "Test",
    cell: ({ row }) => (
      <div>
        <div className="font-mono text-xs text-foreground">{row.original.test_name}</div>
        <div className="text-[11px] text-muted-foreground">{row.original.service}</div>
      </div>
    ),
  },
  {
    accessorKey: "failure_rate",
    header: "Failure Rate",
    cell: ({ getValue }) => {
      const rate = Number(getValue())
      return (
        <span className={cn("font-mono text-xs tabular-nums",
          rate > 30 ? "text-rose-500" : rate > 20 ? "text-amber-500" : "text-muted-foreground"
        )}>
          {rate.toFixed(1)}%
        </span>
      )
    },
  },
  {
    accessorKey: "failures_last_week",
    header: "Failures (7d)",
    cell: ({ getValue }) => (
      <span className="font-mono text-xs tabular-nums text-muted-foreground">{String(getValue())}</span>
    ),
  },
  {
    accessorKey: "avg_duration",
    header: "Avg. Duration",
    cell: ({ getValue }) => (
      <span className="text-xs text-muted-foreground tabular-nums font-mono">
        {Number(getValue()).toFixed(1)}s
      </span>
    ),
  },
  {
    accessorKey: "last_failure",
    header: "Last Failure",
    cell: ({ getValue }) => (
      <span className="text-xs text-muted-foreground">
        {formatRelativeTime(new Date(String(getValue())))}
      </span>
    ),
  },
]

// ─── Environment Health Status ───────────────────────────────────────────────

const ENV_STATUS_STYLES = {
  healthy: { label: "Healthy", className: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20", icon: CheckCircle },
  warning: { label: "Warning", className: "bg-amber-500/10 text-amber-500 border-amber-500/20", icon: AlertTriangle },
  critical: { label: "Critical", className: "bg-rose-500/10 text-rose-500 border-rose-500/20", icon: AlertTriangle },
}

// ─── Analytics Page ──────────────────────────────────────────────────────────

export default function AnalyticsPage() {
  const deploymentData = useMemo(() => generateDeploymentFrequencyData(), [])
  const buildDurationData = useMemo(() => generateBuildDurationData(), [])
  const flakyTests = useMemo(() => generateFlakyTests(), [])
  const environmentHealth = useMemo(() => generateEnvironmentHealth(), [])

  // Summary metrics
  const avgDeployments = deploymentData.reduce((s, d) => s + d.deployments, 0) / deploymentData.length
  const avgBuildDuration = buildDurationData.reduce((s, d) => s + d.avg_duration, 0) / buildDurationData.length
  const totalFlaky = flakyTests.filter(t => t.failure_rate > 20).length
  const healthyEnvs = environmentHealth.filter(e => e.status === "healthy").length

  const summaryStats = [
    {
      label: "Avg Daily Deploys",
      value: avgDeployments.toFixed(1),
      sub: "+12% vs last month",
      up: true,
      icon: TrendingUp
    },
    {
      label: "Avg Build Duration",
      value: `${avgBuildDuration.toFixed(1)}m`,
      sub: "-8% vs last month",
      up: true,
      icon: Clock
    },
    {
      label: "Flaky Tests (>20%)",
      value: totalFlaky.toString(),
      sub: "Need attention",
      up: false,
      icon: AlertTriangle
    },
    {
      label: "Healthy Environments",
      value: `${healthyEnvs}/${environmentHealth.length}`,
      sub: "All systems operational",
      up: true,
      icon: Server
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pipeline Analytics"
        description="Deep insights into CI/CD performance, trends, and system health."
      >
        <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
          Last 30 days
        </Button>
      </PageHeader>

      {/* ── Summary KPIs ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryStats.map((s, i) => (
          <Card
            key={s.label}
            className="border-border/60 animate-fade-in-up"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">{s.label}</p>
                <s.icon className="size-3.5 text-muted-foreground/50" />
              </div>
              <p className="text-xl font-bold font-mono tabular-nums">{s.value}</p>
              <p className={cn("text-[11px] mt-1", s.up ? "text-emerald-500" : "text-amber-500")}>{s.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ── Deployment Frequency + Build Duration ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Deployment Frequency Trend */}
        <Card className="border-border/60 animate-fade-in-up delay-200">
          <CardHeader className="pb-2">
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-sm font-semibold">Deploy Frequency Trend</CardTitle>
                <CardDescription className="text-xs mt-0.5">Daily deployments and rollbacks over time</CardDescription>
              </div>
              <div className="flex items-center gap-4 text-[11px] text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-blue-500" />
                  Deployments
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-rose-500" />
                  Rollbacks
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-2 pb-4 pr-2">
            <LineChart
              data={deploymentData}
              xKey="date"
              series={[
                { key: "deployments", name: "Deployments", color: CHART_HEX.blue },
                { key: "rollbacks", name: "Rollbacks", color: CHART_HEX.rose },
              ]}
              height={240}
              formatY={(v) => `${v}`}
              formatTooltip={(v) => `${v} deploys`}
              showLegend={false}
            />
          </CardContent>
        </Card>

        {/* Build Duration Trends */}
        <Card className="border-border/60 animate-fade-in-up delay-300">
          <CardHeader className="pb-2">
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-sm font-semibold">Build Duration Trends</CardTitle>
                <CardDescription className="text-xs mt-0.5">Average and P95 build times over time</CardDescription>
              </div>
              <div className="flex items-center gap-4 text-[11px] text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-emerald-500" />
                  Average
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-amber-500" />
                  P95
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-2 pb-4 pr-2">
            <LineChart
              data={buildDurationData}
              xKey="date"
              series={[
                { key: "avg_duration", name: "Average", color: CHART_HEX.emerald },
                { key: "p95_duration", name: "P95", color: CHART_HEX.amber },
              ]}
              height={240}
              formatY={(v) => `${v}m`}
              formatTooltip={(v) => `${v} minutes`}
              showLegend={false}
            />
          </CardContent>
        </Card>
      </div>

      {/* ── Environment Health ── */}
      <Card className="border-border/60 animate-fade-in-up delay-400">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">Environment Health</CardTitle>
          <CardDescription className="text-xs">Real-time status of all deployment environments</CardDescription>
        </CardHeader>
        <CardContent className="pt-0 space-y-4">
          {environmentHealth.map((env, i) => {
            const statusConfig = ENV_STATUS_STYLES[env.status]
            const StatusIcon = statusConfig.icon
            return (
              <div key={env.environment}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <StatusIcon className="size-4 text-muted-foreground" />
                      <span className="text-sm font-medium text-foreground">{env.environment}</span>
                    </div>
                    <Badge variant="outline" className={cn("text-[10px] font-medium h-5 px-1.5 border", statusConfig.className)}>
                      {statusConfig.label}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-6 text-xs text-muted-foreground">
                    <span>Uptime: {env.uptime.toFixed(1)}%</span>
                    <span>CPU: {env.cpu_usage.toFixed(0)}%</span>
                    <span>Memory: {env.memory_usage.toFixed(0)}%</span>
                    <span>Services: {env.services_running}/{env.services_total}</span>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[11px] text-muted-foreground">CPU Usage</span>
                      <span className="text-[11px] font-mono">{env.cpu_usage.toFixed(0)}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                      <div
                        className={cn("h-full rounded-full transition-all duration-1000",
                          env.cpu_usage > 70 ? "bg-rose-500" : env.cpu_usage > 50 ? "bg-amber-500" : "bg-emerald-500"
                        )}
                        style={{ width: `${env.cpu_usage}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[11px] text-muted-foreground">Memory Usage</span>
                      <span className="text-[11px] font-mono">{env.memory_usage.toFixed(0)}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                      <div
                        className={cn("h-full rounded-full transition-all duration-1000",
                          env.memory_usage > 80 ? "bg-rose-500" : env.memory_usage > 60 ? "bg-amber-500" : "bg-emerald-500"
                        )}
                        style={{ width: `${env.memory_usage}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[11px] text-muted-foreground">Response Time</span>
                      <span className="text-[11px] font-mono">{env.response_time.toFixed(0)}ms</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                      <div
                        className={cn("h-full rounded-full transition-all duration-1000",
                          env.response_time > 250 ? "bg-rose-500" : env.response_time > 200 ? "bg-amber-500" : "bg-emerald-500"
                        )}
                        style={{ width: `${Math.min(100, (env.response_time / 300) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
                {i < environmentHealth.length - 1 && <Separator className="mt-4 opacity-30" />}
              </div>
            )
          })}
        </CardContent>
      </Card>

      {/* ── Flaky Test Tracker ── */}
      <Card className="border-border/60 animate-fade-in-up delay-500">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">Flaky Test Tracker</CardTitle>
          <CardDescription className="text-xs">Tests with inconsistent results that need attention</CardDescription>
        </CardHeader>
        <CardContent className="pt-0">
          <DataTable
            columns={flakyTestColumns}
            data={flakyTests}
            searchKey="test_name"
            searchPlaceholder="Search tests..."
          />
        </CardContent>
      </Card>
    </div>
  )
}
