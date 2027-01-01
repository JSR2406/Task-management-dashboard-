"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, CheckCircle2, Clock, Circle } from "lucide-react"
import type { Task } from "@/app/actions/tasks"
import { format, addDays, isAfter, isBefore, isToday, startOfDay } from "date-fns"
import { TaskDetailModal } from "./task-detail-modal"

interface TimelineViewProps {
  tasks: Task[]
  onTaskUpdated?: () => void // Add callback for task updates
}

function getProgressIcon(progress: Task["progress"]) {
  switch (progress) {
    case "Completed":
      return <CheckCircle2 className="h-4 w-4 text-emerald-500" />
    case "In Progress":
      return <Clock className="h-4 w-4 text-blue-500" />
    default:
      return <Circle className="h-4 w-4 text-slate-400" />
  }
}

function getProgressColor(progress: Task["progress"]): string {
  switch (progress) {
    case "Completed":
      return "border-emerald-500 bg-emerald-50"
    case "In Progress":
      return "border-blue-500 bg-blue-50"
    default:
      return "border-slate-300 bg-slate-50"
  }
}

export function TimelineView({ tasks, onTaskUpdated }: TimelineViewProps) {
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task)
    setModalOpen(true)
  }

  // Filter tasks with expected completion dates and sort by date
  const timelineTasks = tasks
    .filter((task) => task.expectedCompletionDate)
    .sort((a, b) => {
      const dateA = new Date(a.expectedCompletionDate! + "T00:00:00")
      const dateB = new Date(b.expectedCompletionDate! + "T00:00:00")
      return dateA.getTime() - dateB.getTime()
    })

  const groupedTasks: Record<string, Task[]> = {}
  const today = startOfDay(new Date())
  const endOfThisWeek = addDays(today, 7)
  const endOfNextWeek = addDays(today, 14)
  const endOfThisMonth = addDays(today, 30)

  timelineTasks.forEach((task) => {
    let groupKey: string

    const taskDate = startOfDay(new Date(task.expectedCompletionDate! + "T00:00:00"))

    if (task.overdue) {
      groupKey = "Overdue"
    } else if (isAfter(taskDate, today) || isToday(taskDate)) {
      if (isBefore(taskDate, endOfThisWeek) || isToday(taskDate)) {
        groupKey = "This Week"
      } else if (isBefore(taskDate, endOfNextWeek)) {
        groupKey = "Next Week"
      } else if (isBefore(taskDate, endOfThisMonth)) {
        groupKey = "This Month"
      } else {
        groupKey = "Later"
      }
    } else {
      return
    }

    if (!groupedTasks[groupKey]) {
      groupedTasks[groupKey] = []
    }
    groupedTasks[groupKey].push(task)
  })

  const groupOrder = ["Overdue", "This Week", "Next Week", "This Month", "Later"]
  const sortedGroups = groupOrder.filter((group) => groupedTasks[group]?.length > 0)

  return (
    <>
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Calendar className="h-5 w-5 text-blue-500" />
            Timeline View
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6 max-h-[500px] overflow-y-auto">
            {sortedGroups.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                <p>No tasks with due dates</p>
              </div>
            ) : (
              sortedGroups.map((groupKey) => (
                <div key={groupKey}>
                  <h3
                    className={`text-sm font-semibold mb-3 ${
                      groupKey === "Overdue" ? "text-red-600" : "text-foreground"
                    }`}
                  >
                    {groupKey}
                    <Badge variant="secondary" className="ml-2 text-xs">
                      {groupedTasks[groupKey].length}
                    </Badge>
                  </h3>
                  <div className="relative pl-6 border-l-2 border-muted space-y-3">
                    {groupedTasks[groupKey].map((task) => (
                      <div
                        key={task.id}
                        className={`relative rounded-lg border-l-4 p-3 cursor-pointer transition-all hover:shadow-md ${getProgressColor(task.progress)} ${
                          task.overdue ? "ring-2 ring-red-200" : ""
                        }`}
                        onClick={() => handleTaskClick(task)}
                      >
                        <div className="absolute -left-[1.65rem] top-4 h-3 w-3 rounded-full bg-background border-2 border-muted" />
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-2 min-w-0 flex-1">
                            {getProgressIcon(task.progress)}
                            <div className="min-w-0 flex-1">
                              <h4 className="font-medium text-sm text-foreground truncate">
                                {task.taskSummary || task.taskDescription || "Untitled Task"}
                              </h4>
                              <p className="text-xs text-muted-foreground mt-0.5">
                                {task.assignee} • Due {format(new Date(task.expectedCompletionDate! + "T00:00:00"), "MMM d")}
                              </p>
                            </div>
                          </div>
                          {task.overdue && (
                            <Badge variant="destructive" className="text-xs shrink-0">
                              Overdue
                            </Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
      <TaskDetailModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title="Task Details"
        tasks={selectedTask ? [selectedTask] : []}
        onTaskUpdated={onTaskUpdated} // Pass callback
      />
    </>
  )
}
