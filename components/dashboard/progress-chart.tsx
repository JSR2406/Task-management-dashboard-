"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts"
import type { ProgressDistribution, Task } from "@/app/actions/tasks"
import { TaskDetailModal } from "./task-detail-modal"

interface ProgressChartProps {
  data: ProgressDistribution[]
  allTasks: Task[]
  onTaskUpdated?: () => void // Add callback for task updates
}

export function ProgressChart({ data, allTasks, onTaskUpdated }: ProgressChartProps) {
  const [modalOpen, setModalOpen] = useState(false)
  const [modalTitle, setModalTitle] = useState("")
  const [modalTasks, setModalTasks] = useState<Task[]>([])

  const total = data.reduce((sum, item) => sum + item.value, 0)

  const handlePieClick = (entry: ProgressDistribution) => {
    const filteredTasks = allTasks.filter((t) => t.progress === entry.name)
    setModalTitle(`${entry.name} Tasks`)
    setModalTasks(filteredTasks)
    setModalOpen(true)
  }

  return (
    <>
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Task Progress Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                  style={{ cursor: "pointer" }}
                  onClick={(_, index) => handlePieClick(data[index])}
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const item = payload[0].payload as ProgressDistribution
                      return (
                        <div className="rounded-lg border bg-background p-2 shadow-md">
                          <p className="font-medium">{item.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {item.value} tasks ({((item.value / total) * 100).toFixed(1)}%)
                          </p>
                          <p className="text-xs text-blue-500 mt-1">Click to view details</p>
                        </div>
                      )
                    }
                    return null
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  content={({ payload }) => (
                    <div className="flex flex-wrap justify-center gap-4 pt-2">
                      {payload?.map((entry, index) => (
                        <div key={`legend-${index}`} className="flex items-center gap-2">
                          <div className="h-3 w-3 rounded-full" style={{ backgroundColor: entry.color }} />
                          <span className="text-sm text-muted-foreground">{entry.value}</span>
                        </div>
                      ))}
                    </div>
                  )}
                />
              </PieChart>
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
