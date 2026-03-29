"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle2, Clock, CircleDashed, ListTodo } from "lucide-react"
import type { TaskMetrics, Task } from "@/app/actions/tasks"
import { TaskDetailModal } from "./task-detail-modal"

interface MetricsCardsProps {
  metrics: TaskMetrics
  allTasks: Task[]
  onTaskUpdated?: () => void // Add callback for task updates
}

export function MetricsCards({ metrics, allTasks, onTaskUpdated }: MetricsCardsProps) {
  const [modalOpen, setModalOpen] = useState(false)
  const [modalTitle, setModalTitle] = useState("")
  const [modalTasks, setModalTasks] = useState<Task[]>([])

  const handleCardClick = (cardType: string) => {
    let filteredTasks: Task[] = []
    let title = ""

    switch (cardType) {
      case "total":
        filteredTasks = allTasks
        title = "All Tasks"
        break
      case "completed":
        filteredTasks = allTasks.filter((t) => t.progress === "Completed")
        title = "Completed Tasks"
        break
      case "inProgress":
        filteredTasks = allTasks.filter((t) => t.progress === "In Progress")
        title = "In Progress Tasks"
        break
      case "notStarted":
        filteredTasks = allTasks.filter((t) => t.progress === "Not Started")
        title = "Not Started Tasks"
        break
    }

    setModalTitle(title)
    setModalTasks(filteredTasks)
    setModalOpen(true)
  }

  const cards = [
    {
      title: "Total Tasks",
      value: metrics.total,
      icon: ListTodo,
      color: "text-foreground",
      bgColor: "bg-muted",
      type: "total",
    },
    {
      title: "Completed",
      value: metrics.completed,
      icon: CheckCircle2,
      color: "text-emerald-600",
      bgColor: "bg-emerald-50",
      type: "completed",
    },
    {
      title: "In Progress",
      value: metrics.inProgress,
      icon: Clock,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      type: "inProgress",
    },
    {
      title: "Not Started",
      value: metrics.notStarted,
      icon: CircleDashed,
      color: "text-slate-600",
      bgColor: "bg-slate-50",
      type: "notStarted",
    },
  ]

  return (
    <>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((card) => (
          <Card
            key={card.title}
            className="border-0 shadow-sm cursor-pointer transition-all hover:shadow-md hover:scale-[1.02]"
            onClick={() => handleCardClick(card.type)}
          >
            <CardHeader className="flex flex-row items-center justify-between px-4 py-3 pb-1">
              <CardTitle className="text-sm font-medium text-muted-foreground">{card.title}</CardTitle>
              <div className={`rounded-md p-1.5 ${card.bgColor}`}>
                <card.icon className={`h-4 w-4 ${card.color}`} />
              </div>
            </CardHeader>
            <CardContent className="px-4 pt-1 pb-3">
              <div className={`text-2xl font-bold ${card.color}`}>{card.value}</div>
              {card.title === "Completed" && metrics.total > 0 && (
                <p className="text-xs text-muted-foreground mt-0.5">
                  {Math.round((metrics.completed / metrics.total) * 100)}% completion rate
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
      <TaskDetailModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={modalTitle}
        tasks={modalTasks}
        onTaskUpdated={onTaskUpdated}
      />
    </>
  )
}
