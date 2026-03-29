"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, Legend } from "recharts"
import type { AssigneeWorkload, Task } from "@/app/actions/tasks"
import { TaskDetailModal } from "./task-detail-modal"

interface AssigneeWorkloadChartProps {
  data: AssigneeWorkload[]
  allTasks: Task[]
  onTaskUpdated?: () => void // Add callback for task updates
}

export function AssigneeWorkloadChart({ data, allTasks, onTaskUpdated }: AssigneeWorkloadChartProps) {
  const [modalOpen, setModalOpen] = useState(false)
  const [modalTitle, setModalTitle] = useState("")
  const [modalTasks, setModalTasks] = useState<Task[]>([])

  const handleBarClick = (assignee: string, status?: string) => {
    let filteredTasks = allTasks.filter((t) => t.assignee === assignee || (assignee === "Unassigned" && !t.assignee))

    if (status) {
      filteredTasks = filteredTasks.filter((t) => t.progress === status)
      setModalTitle(`${assignee} - ${status} Tasks`)
    } else {
      setModalTitle(`${assignee}'s Tasks`)
    }

    setModalTasks(filteredTasks)
    setModalOpen(true)
  }

  return (
    <>
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Assignee Workload</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ left: 10, right: 10 }}>
                <XAxis
                  dataKey="assignee"
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis tick={{ fontSize: 12 }} tickLine={false} />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="rounded-lg border bg-background p-3 shadow-md">
                          <p className="font-medium mb-2">{label}</p>
                          {payload.map((item, index) => (
                            <p key={index} className="text-sm" style={{ color: item.color }}>
                              {item.name}: {item.value}
                            </p>
                          ))}
                          <p className="text-xs text-blue-500 mt-2">Click bar to view details</p>
                        </div>
                      )
                    }
                    return null
                  }}
                />
                <Legend verticalAlign="top" height={36} />
                <Bar
                  dataKey="completed"
                  name="Completed"
                  stackId="a"
                  fill="#22c55e"
                  radius={[0, 0, 0, 0]}
                  cursor="pointer"
                  onClick={(data) => handleBarClick(data.assignee, "Completed")}
                />
                <Bar
                  dataKey="inProgress"
                  name="In Progress"
                  stackId="a"
                  fill="#3b82f6"
                  radius={[0, 0, 0, 0]}
                  cursor="pointer"
                  onClick={(data) => handleBarClick(data.assignee, "In Progress")}
                />
                <Bar
                  dataKey="notStarted"
                  name="Not Started"
                  stackId="a"
                  fill="#94a3b8"
                  radius={[4, 4, 0, 0]}
                  cursor="pointer"
                  onClick={(data) => handleBarClick(data.assignee, "Not Started")}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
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
