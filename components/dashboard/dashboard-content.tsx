"use client"

import { useCallback } from "react"
import { useRouter } from "next/navigation"
import type { Task, TaskMetrics, ProgressDistribution, AssigneeWorkload } from "@/app/actions/tasks"
import { MetricsCards } from "@/components/dashboard/metrics-cards"
import { ProgressChart } from "@/components/dashboard/progress-chart"
import { AssigneeWorkloadChart } from "@/components/dashboard/assignee-workload"
import { ImportantTasksList } from "@/components/dashboard/important-tasks-list"
import { TimelineView } from "@/components/dashboard/timeline-view"
import { DraggableDashboard } from "@/components/dashboard/draggable-dashboard"

interface DashboardContentProps {
  metrics: TaskMetrics
  progressData: ProgressDistribution[]
  workloadData: AssigneeWorkload[]
  importantTasks: Task[]
  allTasks: Task[]
}

export function DashboardContent({
  metrics,
  progressData,
  workloadData,
  importantTasks,
  allTasks,
}: DashboardContentProps) {
  const router = useRouter()

  const handleTaskUpdated = useCallback(() => {
    router.refresh()
  }, [router])

  const dashboardModules = [
    {
      id: "metrics",
      title: "Key Metrics",
      content: <MetricsCards metrics={metrics} allTasks={allTasks} onTaskUpdated={handleTaskUpdated} />,
      size: "metrics" as const,
    },
    {
      id: "progress-workload",
      title: "Progress & Workload",
      content: (
        <div className="grid gap-4 lg:grid-cols-2">
          <ProgressChart data={progressData} allTasks={allTasks} onTaskUpdated={handleTaskUpdated} />
          <AssigneeWorkloadChart data={workloadData} allTasks={allTasks} onTaskUpdated={handleTaskUpdated} />
        </div>
      ),
      size: "full" as const,
    },
    {
      id: "important-timeline",
      title: "Important Tasks & Timeline",
      content: (
        <div className="grid gap-4 lg:grid-cols-2">
          <ImportantTasksList tasks={importantTasks} onTaskUpdated={handleTaskUpdated} />
          <TimelineView tasks={allTasks} onTaskUpdated={handleTaskUpdated} />
        </div>
      ),
      size: "full" as const,
    },
  ]

  return <DraggableDashboard modules={dashboardModules} />
}
