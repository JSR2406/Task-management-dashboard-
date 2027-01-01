"use client"

import { useCallback, useEffect, useState } from "react"
import { getDashboardData, createTask, clearTasks, TASK_EVENT, type DashboardData } from "@/app/actions/tasks"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { TaskDetailModal } from "./task-detail-modal"
import { MetricsCards } from "@/components/dashboard/metrics-cards"
import { ProgressChart } from "@/components/dashboard/progress-chart"
import { AssigneeWorkloadChart } from "@/components/dashboard/assignee-workload"
import { ImportantTasksList } from "@/components/dashboard/important-tasks-list"
import { TimelineView } from "@/components/dashboard/timeline-view"
import { DraggableDashboard } from "@/components/dashboard/draggable-dashboard"

export function DashboardContent() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [error, setError] = useState("")
  const [title, setTitle] = useState("")
  const [open, setOpen] = useState(false)
  const handleTaskUpdated = useCallback(() => {
    try { setData(getDashboardData()); setError("") }
    catch { setError("This tab's local storage is unavailable or invalid. Clear it to restart."); setData(null) }
  }, [])
  useEffect(() => {
    handleTaskUpdated()
    window.addEventListener(TASK_EVENT, handleTaskUpdated)
    return () => window.removeEventListener(TASK_EVENT, handleTaskUpdated)
  }, [handleTaskUpdated])
  const clear = () => {
    if (!window.confirm("Delete all tasks in this tab?")) return
    try { clearTasks(); setError("") }
    catch { setError("Could not clear local storage.") }
  }
  if (!data) return <div role="status">{error || "Loading local workspace…"} {error && <Button onClick={clear}>Clear local tasks</Button>}</div>
  const { metrics, progressData, workloadData, importantTasks, tasks: allTasks } = data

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

  return <>
    <form className="flex flex-wrap gap-2 mb-4" onSubmit={e => {
      e.preventDefault()
      try { createTask({taskSummary: title}); setTitle(""); setError("") }
      catch { setError("Could not create task. Enter a title of 1–160 characters and keep within the local storage limit.") }
    }}>
      <Input aria-label="New task title" placeholder="Synthetic task title" required maxLength={160} value={title} onChange={e=>setTitle(e.target.value)} className="max-w-sm" />
      <Button type="submit">Create task</Button>
      <Button type="button" variant="outline" onClick={()=>setOpen(true)}>View all tasks</Button>
      <Button type="button" variant="outline" onClick={clear}>Clear this tab</Button>
    </form>
    {error && <p role="alert" className="text-red-600 mb-3">{error}</p>}
    <TaskDetailModal open={open} onOpenChange={setOpen} title="Local tasks" tasks={allTasks} onTaskUpdated={handleTaskUpdated} />
    <DraggableDashboard modules={dashboardModules} />
  </>
}
