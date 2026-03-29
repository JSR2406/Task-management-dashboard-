"use server"

import { sqlQuery, updateRecord } from "@/lib/teable"

const BASE_ID = "bseXFYU8K1xorCc0hPd"
const TABLE_ID = "tblK6kP2AvfCEleCi98"
const TABLE_NAME = '"bseXFYU8K1xorCc0hPd"."task_managementa4ndJhDtD8"'

export interface Task {
  id: string
  taskDescription: string
  taskSummary: string
  assignee: string
  startDate: string | null
  expectedCompletionDate: string | null
  actualCompletionDate: string | null
  important: boolean
  overdue: boolean
  latestProgressUpdate: string
  notes: string
  progress: "Completed" | "In Progress" | "Not Started" | null
}

function calculateIsOverdue(expectedCompletionDate: string | null, actualCompletionDate: string | null): boolean {
  if (!expectedCompletionDate) {
    return false
  }

  const expectedDate = new Date(expectedCompletionDate)
  expectedDate.setHours(0, 0, 0, 0)

  if (actualCompletionDate) {
    const actualDate = new Date(actualCompletionDate)
    actualDate.setHours(0, 0, 0, 0)
    return actualDate > expectedDate
  } else {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return today > expectedDate
  }
}

export async function getTasks(): Promise<Task[]> {
  try {
    console.log("[v0] getTasks: Starting query")
    const { rows } = await sqlQuery(
      BASE_ID,
      `SELECT 
        "__id",
        "Task_Description",
        "Task_Summary",
        "Assignee",
        "Start_Date",
        "Expected_Completion_Date",
        "Actual_Completion_Date",
        "Delayed",
        "Latest_Progress_Update",
        "Notes",
        "Progress"
      FROM ${TABLE_NAME}
      ORDER BY "Expected_Completion_Date" ASC NULLS LAST`,
    )
    console.log("[v0] getTasks: Got rows:", rows.length)

    return rows.map((row) => ({
      id: row.__id as string,
      taskDescription: (row.Task_Description as string) || "",
      taskSummary: (row.Task_Summary as string) || "",
      assignee: (row.Assignee as string) || "Unassigned",
      startDate: row.Start_Date as string | null,
      expectedCompletionDate: row.Expected_Completion_Date as string | null,
      actualCompletionDate: row.Actual_Completion_Date as string | null,
      important: row.Delayed === true,
      overdue: calculateIsOverdue(
        row.Expected_Completion_Date as string | null,
        row.Actual_Completion_Date as string | null,
      ),
      latestProgressUpdate: (row.Latest_Progress_Update as string) || "",
      notes: (row.Notes as string) || "",
      progress: row.Progress as Task["progress"],
    }))
  } catch (error) {
    console.error("[v0] getTasks error:", error)
    throw error
  }
}

export interface TaskMetrics {
  total: number
  completed: number
  inProgress: number
  notStarted: number
  important: number
  overdue: number
}

export interface ProgressDistribution {
  name: string
  value: number
  fill: string
}

export interface AssigneeWorkload {
  assignee: string
  total: number
  completed: number
  inProgress: number
  notStarted: number
}

export interface DashboardData {
  tasks: Task[]
  metrics: TaskMetrics
  progressData: ProgressDistribution[]
  workloadData: AssigneeWorkload[]
  importantTasks: Task[]
}

export async function getDashboardData(): Promise<DashboardData> {
  try {
    // Single query to get all tasks
    const { rows } = await sqlQuery(
      BASE_ID,
      `SELECT 
        "__id",
        "Task_Description",
        "Task_Summary",
        "Assignee",
        "Start_Date",
        "Expected_Completion_Date",
        "Actual_Completion_Date",
        "Delayed",
        "Latest_Progress_Update",
        "Notes",
        "Progress"
      FROM ${TABLE_NAME}
      ORDER BY "Expected_Completion_Date" ASC NULLS LAST`,
    )

    // Transform rows to Task objects
    const tasks: Task[] = rows.map((row) => ({
      id: row.__id as string,
      taskDescription: (row.Task_Description as string) || "",
      taskSummary: (row.Task_Summary as string) || "",
      assignee: (row.Assignee as string) || "Unassigned",
      startDate: row.Start_Date as string | null,
      expectedCompletionDate: row.Expected_Completion_Date as string | null,
      actualCompletionDate: row.Actual_Completion_Date as string | null,
      important: row.Delayed === true,
      overdue: calculateIsOverdue(
        row.Expected_Completion_Date as string | null,
        row.Actual_Completion_Date as string | null,
      ),
      latestProgressUpdate: (row.Latest_Progress_Update as string) || "",
      notes: (row.Notes as string) || "",
      progress: row.Progress as Task["progress"],
    }))

    // Calculate metrics from tasks
    const metrics: TaskMetrics = {
      total: tasks.length,
      completed: tasks.filter((t) => t.progress === "Completed").length,
      inProgress: tasks.filter((t) => t.progress === "In Progress").length,
      notStarted: tasks.filter((t) => t.progress === "Not Started").length,
      important: tasks.filter((t) => t.important).length,
      overdue: tasks.filter((t) => t.overdue).length,
    }

    // Calculate progress distribution
    const colorMap: Record<string, string> = {
      Completed: "#22c55e",
      "In Progress": "#3b82f6",
      "Not Started": "#94a3b8",
    }
    const progressCounts = tasks.reduce(
      (acc, task) => {
        if (task.progress) {
          acc[task.progress] = (acc[task.progress] || 0) + 1
        }
        return acc
      },
      {} as Record<string, number>,
    )
    const progressData: ProgressDistribution[] = Object.entries(progressCounts).map(([name, value]) => ({
      name,
      value,
      fill: colorMap[name] || "#94a3b8",
    }))

    // Calculate assignee workload
    const workloadMap = tasks.reduce(
      (acc, task) => {
        const assignee = task.assignee || "Unassigned"
        if (!acc[assignee]) {
          acc[assignee] = { total: 0, completed: 0, inProgress: 0, notStarted: 0 }
        }
        acc[assignee].total++
        if (task.progress === "Completed") acc[assignee].completed++
        else if (task.progress === "In Progress") acc[assignee].inProgress++
        else if (task.progress === "Not Started") acc[assignee].notStarted++
        return acc
      },
      {} as Record<string, { total: number; completed: number; inProgress: number; notStarted: number }>,
    )
    const workloadData: AssigneeWorkload[] = Object.entries(workloadMap)
      .map(([assignee, data]) => ({ assignee, ...data }))
      .sort((a, b) => b.total - a.total)

    // Filter important tasks
    const importantTasks = tasks.filter((t) => t.important)

    return {
      tasks,
      metrics,
      progressData,
      workloadData,
      importantTasks,
    }
  } catch (error) {
    console.error("[v0] getDashboardData error:", error)
    throw error
  }
}

export async function getTaskMetrics(): Promise<TaskMetrics> {
  try {
    console.log("[v0] getTaskMetrics: Starting query")
    const { rows } = await sqlQuery(
      BASE_ID,
      `SELECT 
        "__id",
        "Expected_Completion_Date",
        "Actual_Completion_Date",
        "Delayed",
        "Progress"
      FROM ${TABLE_NAME}`,
    )

    const total = rows.length
    const completed = rows.filter((r) => r.Progress === "Completed").length
    const inProgress = rows.filter((r) => r.Progress === "In Progress").length
    const notStarted = rows.filter((r) => r.Progress === "Not Started").length
    const important = rows.filter((r) => r.Delayed === true).length
    const overdue = rows.filter((r) =>
      calculateIsOverdue(r.Expected_Completion_Date as string | null, r.Actual_Completion_Date as string | null),
    ).length

    console.log("[v0] getTaskMetrics: Calculated metrics:", {
      total,
      completed,
      inProgress,
      notStarted,
      important,
      overdue,
    })

    return {
      total,
      completed,
      inProgress,
      notStarted,
      important,
      overdue,
    }
  } catch (error) {
    console.error("[v0] getTaskMetrics error:", error)
    throw error
  }
}

export async function getProgressDistribution(): Promise<ProgressDistribution[]> {
  try {
    console.log("[v0] getProgressDistribution: Starting query")
    const { rows } = await sqlQuery(
      BASE_ID,
      `SELECT 
        "Progress",
        COUNT(*) as count
      FROM ${TABLE_NAME}
      WHERE "Progress" IS NOT NULL
      GROUP BY "Progress"`,
    )
    console.log("[v0] getProgressDistribution: Got rows:", rows)

    const colorMap: Record<string, string> = {
      Completed: "#22c55e",
      "In Progress": "#3b82f6",
      "Not Started": "#94a3b8",
    }

    return rows.map((row) => ({
      name: (row.Progress as string) || "Unknown",
      value: Number(row.count) || 0,
      fill: colorMap[row.Progress as string] || "#94a3b8",
    }))
  } catch (error) {
    console.error("[v0] getProgressDistribution error:", error)
    throw error
  }
}

export async function getAssigneeWorkload(): Promise<AssigneeWorkload[]> {
  try {
    console.log("[v0] getAssigneeWorkload: Starting query")
    const { rows } = await sqlQuery(
      BASE_ID,
      `SELECT 
        COALESCE("Assignee", 'Unassigned') as assignee,
        COUNT(*) as total,
        COUNT(CASE WHEN "Progress" = 'Completed' THEN 1 END) as completed,
        COUNT(CASE WHEN "Progress" = 'In Progress' THEN 1 END) as in_progress,
        COUNT(CASE WHEN "Progress" = 'Not Started' THEN 1 END) as not_started
      FROM ${TABLE_NAME}
      GROUP BY "Assignee"
      ORDER BY total DESC`,
    )
    console.log("[v0] getAssigneeWorkload: Got rows:", rows)

    return rows.map((row) => ({
      assignee: (row.assignee as string) || "Unassigned",
      total: Number(row.total) || 0,
      completed: Number(row.completed) || 0,
      inProgress: Number(row.in_progress) || 0,
      notStarted: Number(row.not_started) || 0,
    }))
  } catch (error) {
    console.error("[v0] getAssigneeWorkload error:", error)
    throw error
  }
}

export async function getImportantTasks(): Promise<Task[]> {
  try {
    console.log("[v0] getImportantTasks: Starting query")
    const { rows } = await sqlQuery(
      BASE_ID,
      `SELECT 
        "__id",
        "Task_Description",
        "Task_Summary",
        "Assignee",
        "Start_Date",
        "Expected_Completion_Date",
        "Actual_Completion_Date",
        "Delayed",
        "Latest_Progress_Update",
        "Notes",
        "Progress"
      FROM ${TABLE_NAME}
      WHERE "Delayed" = true
      ORDER BY "Expected_Completion_Date" ASC NULLS LAST`,
    )

    const tasks = rows.map((row) => ({
      id: row.__id as string,
      taskDescription: (row.Task_Description as string) || "",
      taskSummary: (row.Task_Summary as string) || "",
      assignee: (row.Assignee as string) || "Unassigned",
      startDate: row.Start_Date as string | null,
      expectedCompletionDate: row.Expected_Completion_Date as string | null,
      actualCompletionDate: row.Actual_Completion_Date as string | null,
      important: true,
      overdue: calculateIsOverdue(
        row.Expected_Completion_Date as string | null,
        row.Actual_Completion_Date as string | null,
      ),
      latestProgressUpdate: (row.Latest_Progress_Update as string) || "",
      notes: (row.Notes as string) || "",
      progress: row.Progress as Task["progress"],
    }))

    console.log("[v0] getImportantTasks: Got important tasks:", tasks.length)

    return tasks
  } catch (error) {
    console.error("[v0] getImportantTasks error:", error)
    throw error
  }
}

export interface UpdateTaskInput {
  taskDescription?: string
  taskSummary?: string
  assignee?: string
  startDate?: string | null
  expectedCompletionDate?: string | null
  actualCompletionDate?: string | null
  important?: boolean
  latestProgressUpdate?: string
  notes?: string
  progress?: "Completed" | "In Progress" | "Not Started" | null
}

export async function updateTask(taskId: string, updates: UpdateTaskInput): Promise<void> {
  try {
    const fieldMapping: Record<string, string> = {
      taskDescription: "fldRzqdm0u6qraPiYpL",
      taskSummary: "fldvj92y5T7bWNs8O31",
      assignee: "fldZqar9HUknal7i8Rw",
      startDate: "flddnnAZc3W5uKfHDYx",
      expectedCompletionDate: "fldclxBlnhBJivTl6nZ",
      actualCompletionDate: "fldIzCdJ8ISEXDFXuu8",
      important: "fldNKAalfbBMsbFD23v",
      latestProgressUpdate: "fld0OvsVj18ZKIkqWam",
      notes: "fld47flvRtj5o7jkxB4",
      progress: "fldNyAUwlGmgxibb8PD",
    }

    const fields: Record<string, unknown> = {}

    for (const [key, value] of Object.entries(updates)) {
      const fieldId = fieldMapping[key]
      if (fieldId && value !== undefined) {
        fields[fieldId] = value
      }
    }

    if (Object.keys(fields).length > 0) {
      await updateRecord(TABLE_ID, taskId, fields)
    }
  } catch (error) {
    console.error("[v0] updateTask error:", error)
    throw error
  }
}
