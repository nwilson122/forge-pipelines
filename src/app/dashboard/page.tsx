"use client"

import { useMemo } from "react"
import type { ColumnDef } from "@tanstack/react-table"
import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/charts/stat-card"
import { AreaChart } from "@/components/charts/area-chart"
import { DonutChart } from "@/components/charts/donut-chart"
import { DataTable } from "@/components/data/data-table"
import { ActivityFeed } from "@/components/data/activity-feed"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Download, RefreshCw, Calendar, GitBranch, Clock } from "lucide-react"
import {
  generateBuilds,
  generateBuildSuccessData,
  generateCICDActivityFeed,
  BUILDS_BY_STATUS,
} from "@/lib/mock-data"
import { formatRelativeTime } from "@/lib/utils"
import type { StatCard as StatCardType, Build, BuildStatus } from "@/types"
import { cn } from "@/lib/utils"

// ─── KPI Data ────────────────────────────────────────────────────────────────

const KPI_STATS: StatCardType[] = [
  {
    id: "builds-today",
    title: "Builds Today",
    value: "47",
    rawValue: 47,
    change: 5,
    changeLabel: "38 passed / 6 failed / 3 running",
    icon: "CheckCircle",
    trend: "up",
    sparkline: [32, 38, 41, 35, 42, 46, 39, 44, 48, 43, 45, 47],
  },
  {
    id: "deploy-frequency",
    title: "Deploy Frequency",
    value: "4.2/day",
    rawValue: 4.2,
    change: 0.8,
    changeLabel: "vs last week",
    icon: "Rocket",
    trend: "up",
    sparkline: [3.1, 3.3, 3.8, 3.5, 3.9, 4.1, 3.7, 4.0, 4.4, 4.1, 4.3, 4.2],
  },
  {
    id: "avg-build-time",
    title: "Avg Build Time",
    value: "3m42s",
    rawValue: 3.7,
    change: -18,
    changeLabel: "improvement",
    icon: "Clock",
    trend: "up",
    sparkline: [4.8, 4.9, 4.7, 4.6, 4.5, 4.4, 4.6, 4.3, 4.2, 4.4, 4.3, 3.7],
  },
  {
    id: "test-coverage",
    title: "Test Coverage",
    value: "84.2%",
    rawValue: 84.2,
    change: 1.4,
    changeLabel: "this month",
    icon: "Shield",
    trend: "up",
    sparkline: [79.1, 80.2, 81.1, 80.8, 82.3, 82.8, 81.9, 83.1, 83.7, 83.4, 84.0, 84.2],
  },
]

// ─── Build table columns ─────────────────────────────────────────────────────

const BUILD_STATUS_STYLES: Record<BuildStatus, { label: string; className: string }> = {
  success: { label: "Success", className: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" },
  failed: { label: "Failed", className: "bg-rose-500/10 text-rose-500 border-rose-500/20" },
  running: { label: "Running", className: "bg-blue-500/10 text-blue-500 border-blue-500/20" },
  cancelled: { label: "Cancelled", className: "bg-muted text-muted-foreground border-border" },
  pending: { label: "Pending", className: "bg-amber-500/10 text-amber-500 border-amber-500/20" },
}

const buildColumns: ColumnDef<Build>[] = [
  {
    accessorKey: "number",
    header: "Build#",
    cell: ({ getValue }) => (
      <div className="font-mono text-xs">
        #{String(getValue())}
      </div>
    ),
  },
  {
    accessorKey: "branch",
    header: "Branch",
    cell: ({ getValue }) => (
      <div className="flex items-center gap-1">
        <GitBranch className="size-2.5 text-muted-foreground" />
        <span className="text-xs text-foreground">{String(getValue())}</span>
      </div>
    ),
  },
  {
    accessorKey: "commitSha",
    header: "Commit",
    cell: ({ getValue, row }) => (
      <div>
        <div className="font-mono text-xs text-foreground">{String(getValue()).substring(0, 7)}</div>
        <div className="text-[10px] text-muted-foreground truncate max-w-[120px]">
          {row.original.commitMessage}
        </div>
      </div>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ getValue }) => {
      const status = getValue() as BuildStatus
      const cfg = BUILD_STATUS_STYLES[status]
      return (
        <Badge variant="outline" className={cn("text-[10px] font-medium h-5 px-1.5 border", cfg.className)}>
          {cfg.label}
        </Badge>
      )
    },
  },
  {
    accessorKey: "duration",
    header: "Duration",
    cell: ({ getValue, row }) => {
      const duration = Number(getValue())
      const status = row.original.status
      return (
        <div className="flex items-center gap-1">
          <Clock className="size-2.5 text-muted-foreground" />
          <span className="font-mono text-xs tabular-nums">
            {status === "running" ? "~" : ""}{duration}m
          </span>
        </div>
      )
    },
  },
  {
    accessorKey: "triggeredBy",
    header: "Triggered By",
    cell: ({ getValue }) => (
      <span className="text-xs text-muted-foreground">{String(getValue())}</span>
    ),
  },
  {
    accessorKey: "timestamp",
    header: "Time",
    cell: ({ getValue }) => (
      <span className="text-xs text-muted-foreground">
        {formatRelativeTime(new Date(String(getValue())))}
      </span>
    ),
  },
]

// ─── Dashboard Page ───────────────────────────────────────────────────────────

export default function DashboardPage() {
  const buildSuccessData = useMemo(() => generateBuildSuccessData(), [])
  const builds = useMemo(() => generateBuilds(25), [])
  const activityFeed = useMemo(() => generateCICDActivityFeed(12), [])
  const totalBuilds = BUILDS_BY_STATUS.reduce((s, d) => s + d.value, 0)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Forge — Build Intelligence"
        description="Monitor builds, deployments, and pipeline health across all services."
      >
        <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
          <Calendar className="size-3.5" />
          Last 30 days
        </Button>
        <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
          <Download className="size-3.5" />
          Export
        </Button>
        <Button size="sm" className="h-8 gap-1.5 text-xs">
          <RefreshCw className="size-3.5" />
          Refresh
        </Button>
      </PageHeader>

      {/* ── Row 1: KPI Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {KPI_STATS.map((stat, i) => (
          <StatCard key={stat.id} stat={stat} animationDelay={i * 80} />
        ))}
      </div>

      {/* ── Row 2: Build Success Rate + Service Failures ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Build Success Rate Area Chart */}
        <Card className="lg:col-span-2 border-border/60 animate-fade-in-up delay-300">
          <CardHeader className="pb-2">
            <div className="flex items-start justify-between gap-4">
              <div>
                <CardTitle className="text-sm font-semibold">Build Success Rate (30 days)</CardTitle>
                <CardDescription className="text-xs mt-0.5">Daily build success vs failure trends</CardDescription>
              </div>
              <Tabs defaultValue="success-rate" className="shrink-0">
                <TabsList className="h-7 p-0.5">
                  <TabsTrigger value="success-rate" className="text-[11px] h-6 px-2.5">Success Rate</TabsTrigger>
                  <TabsTrigger value="counts" className="text-[11px] h-6 px-2.5">Counts</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </CardHeader>
          <CardContent className="pt-2 pb-4 pr-2">
            <AreaChart
              data={buildSuccessData}
              xKey="date"
              series={[
                { key: "success", name: "Success" },
                { key: "failed", name: "Failed" },
              ]}
              height={260}
              formatY={(v) => `${v}`}
              formatTooltip={(v) => `${v} builds`}
            />
          </CardContent>
        </Card>

        {/* Builds by Status Donut */}
        <Card className="border-border/60 animate-fade-in-up delay-400">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Builds by Status</CardTitle>
            <CardDescription className="text-xs">
              {totalBuilds} total builds today
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0 pb-4">
            <DonutChart
              data={BUILDS_BY_STATUS}
              height={200}
              innerRadius={65}
              outerRadius={90}
              formatValue={(v) => `${v} builds`}
              centerValue={totalBuilds.toString()}
              centerLabel="Total"
            />
          </CardContent>
        </Card>
      </div>

      {/* ── Row 3: Recent Builds + Activity ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pipeline Runs Table */}
        <Card className="lg:col-span-2 border-border/60 animate-fade-in-up delay-400">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-semibold">Pipeline Runs</CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Latest {builds.length} pipeline executions across all repositories
                </CardDescription>
              </div>
              <Button variant="ghost" size="sm" className="h-7 text-xs text-muted-foreground">
                View all
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <DataTable
              columns={buildColumns}
              data={builds}
              searchKey="service"
              searchPlaceholder="Search services..."
            />
          </CardContent>
        </Card>

        {/* CI/CD Activity Feed */}
        <Card className="border-border/60 animate-fade-in-up delay-500">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold">Pipeline Activity</CardTitle>
              <span className="text-[10px] font-medium text-muted-foreground bg-muted rounded-full px-2 py-0.5">
                Live
              </span>
            </div>
            <CardDescription className="text-xs">Real-time CI/CD events</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <ActivityFeed items={activityFeed} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
