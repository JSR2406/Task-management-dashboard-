import { getDashboardData } from "@/app/actions/tasks"
import { DashboardContent } from "@/components/dashboard/dashboard-content"
import { LayoutDashboard } from "lucide-react"

export default async function DashboardPage() {
  const { metrics, progressData, workloadData, importantTasks, tasks: allTasks } = await getDashboardData()

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        {/* Header */}
        <div className="mb-4">
          <div className="flex items-center gap-3 mb-1">
            <div className="rounded-lg bg-blue-600 p-1.5">
              <LayoutDashboard className="h-5 w-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-foreground">Task Management Dashboard</h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Overview of your team&apos;s tasks, progress, and workload.{" "}
            <span className="text-xs text-muted-foreground/70">Drag modules to rearrange.</span>
          </p>
        </div>

        <DashboardContent
          metrics={metrics}
          progressData={progressData}
          workloadData={workloadData}
          importantTasks={importantTasks}
          allTasks={allTasks}
        />
      </div>
    </div>
  )
}
