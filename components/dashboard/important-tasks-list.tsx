"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Star, Calendar, User } from "lucide-react"
import type { Task } from "@/app/actions/tasks"
import { format } from "date-fns"
import { TaskDetailModal } from "./task-detail-modal"

interface ImportantTasksListProps {
  tasks: Task[]
  onTaskUpdated?: () => void // Add callback for task updates
}

function getProgressColor(progress: Task["progress"]): string {
  switch (progress) {
    case "Completed":
      return "bg-emerald-100 text-emerald-700 border-emerald-200"
    case "In Progress":
      return "bg-blue-100 text-blue-700 border-blue-200"
    case "Not Started":
      return "bg-slate-100 text-slate-700 border-slate-200"
    default:
      return "bg-muted text-muted-foreground"
  }
}

export function ImportantTasksList({ tasks, onTaskUpdated }: ImportantTasksListProps) {
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task)
    setModalOpen(true)
  }

  if (tasks.length === 0) {
    return (
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Star className="h-5 w-5 text-amber-500" />
            Important Tasks
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
            <p>No important tasks</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Star className="h-5 w-5 text-amber-500" />
            Important Tasks ({tasks.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 max-h-[400px] overflow-y-auto">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="rounded-lg border border-amber-100 bg-amber-50/50 p-4 cursor-pointer transition-all hover:shadow-md hover:border-amber-200"
                onClick={() => handleTaskClick(task)}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-foreground truncate">
                      {task.taskSummary || task.taskDescription || "Untitled Task"}
                    </h4>
                    {task.taskDescription && task.taskSummary && (
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{task.taskDescription}</p>
                    )}
                  </div>
                  {task.progress && (
                    <Badge variant="outline" className={`text-xs ${getProgressColor(task.progress)}`}>
                      {task.progress}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <User className="h-3.5 w-3.5" />
                    <span>{task.assignee}</span>
                  </div>
                  {task.expectedCompletionDate && (
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>Due: {format(new Date(task.expectedCompletionDate), "MMM d, yyyy")}</span>
                    </div>
                  )}
                </div>
                {task.latestProgressUpdate && (
                  <p className="text-sm text-muted-foreground mt-2 italic">
                    Latest update: {task.latestProgressUpdate}
                  </p>
                )}
              </div>
            ))}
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
