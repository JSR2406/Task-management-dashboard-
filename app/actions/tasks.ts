// Browser-only review store. No server actions, shared database or provider reads.
import { z } from "zod"

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(v => {
  const parsed = new Date(v + "T00:00:00Z")
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === v
}, "Invalid calendar date").nullable()
const fields = z.object({
  taskSummary: z.string().trim().min(1).max(160),
  taskDescription: z.string().max(2000),
  assignee: z.string().trim().max(80),
  startDate: date, expectedCompletionDate: date, actualCompletionDate: date,
  important: z.boolean(),
  latestProgressUpdate: z.string().max(1000),
  notes: z.string().max(2000),
  progress: z.enum(["Completed", "In Progress", "Not Started"]).nullable(),
}).strict()
const record = fields.extend({ id: z.string().uuid() }).strict()
type StoredTask = z.infer<typeof record>
export type Task = StoredTask & { overdue: boolean }
export type UpdateTaskInput = Partial<z.infer<typeof fields>>
export interface TaskMetrics { total: number; completed: number; inProgress: number; notStarted: number; important: number; overdue: number }
export interface ProgressDistribution { name: string; value: number; fill: string }
export interface AssigneeWorkload { assignee: string; total: number; completed: number; inProgress: number; notStarted: number }
export interface DashboardData { tasks: Task[]; metrics: TaskMetrics; progressData: ProgressDistribution[]; workloadData: AssigneeWorkload[]; importantTasks: Task[] }
type StorageLike = Pick<Storage, "getItem" | "setItem">
export const STORAGE_KEY = "task-review-v1"
export const TASK_EVENT = "task-review-change"
const LIMIT = 100
const MAX_BYTES = 1_000_000
const defaults: z.infer<typeof fields> = {
  taskSummary: "", taskDescription: "", assignee: "", startDate: null,
  expectedCompletionDate: null, actualCompletionDate: null, important: false,
  latestProgressUpdate: "", notes: "", progress: "Not Started",
}
function validateTask(value: unknown): StoredTask {
  const parsed = record.parse(value)
  if (parsed.startDate && parsed.expectedCompletionDate && parsed.startDate > parsed.expectedCompletionDate) throw Error("Due date must not precede start date.")
  if (parsed.startDate && parsed.actualCompletionDate && parsed.startDate > parsed.actualCompletionDate) throw Error("Completion date must not precede start date.")
  if (parsed.actualCompletionDate && parsed.progress !== "Completed") throw Error("Completion date requires Completed status.")
  return parsed
}
export function createTaskStore(storage: StorageLike, id = () => crypto.randomUUID()) {
  function read(): StoredTask[] {
    const raw = storage.getItem(STORAGE_KEY)
    if (!raw) return []
    if (raw.length > MAX_BYTES) throw Error("Local store exceeds limits.")
    const parsed = z.array(record).max(LIMIT).parse(JSON.parse(raw))
    if (new Set(parsed.map(t => t.id)).size !== parsed.length) throw Error("Duplicate task IDs in local store.")
    return parsed.map(validateTask)
  }
  function save(tasks: StoredTask[]) {
    const raw = JSON.stringify(tasks)
    if (tasks.length > LIMIT || raw.length > MAX_BYTES) throw Error("Local task limit reached.")
    storage.setItem(STORAGE_KEY, raw) // failure must not be reported as success
  }
  return {
    list: read,
    create(input: unknown) {
      const updates = fields.partial().parse(input)
      const task = validateTask({ ...defaults, ...updates, id: id() })
      const tasks = read()
      if (tasks.some(t => t.id === task.id)) throw Error("Duplicate task ID.")
      save([...tasks, task]); return task
    },
    update(taskId: string, input: unknown) {
      const updates = fields.partial().parse(input)
      const tasks = read()
      const index = tasks.findIndex(t => t.id === taskId)
      if (index < 0) throw Error("Task not found in this tab.")
      const updated = validateTask({ ...tasks[index], ...updates })
      tasks[index] = updated; save(tasks); return updated
    },
    delete(taskId: string) {
      const tasks = read()
      if (!tasks.some(t => t.id === taskId)) throw Error("Task not found in this tab.")
      save(tasks.filter(t => t.id !== taskId))
    },
    clear() { save([]) },
  }
}
function todayLocal() {
  const d = new Date()
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-")
}
export function summarize(rows: StoredTask[], today = todayLocal()): DashboardData {
  const tasks: Task[] = rows.map(t => ({
    ...t, progress: t.progress ?? "Not Started", assignee: t.assignee || "Unassigned",
    overdue: !!t.expectedCompletionDate && (t.actualCompletionDate ? t.actualCompletionDate > t.expectedCompletionDate : t.progress !== "Completed" && today > t.expectedCompletionDate)
  })).sort((a,b) => (a.expectedCompletionDate || "9999").localeCompare(b.expectedCompletionDate || "9999"))
  const status = (s: Task["progress"]) => tasks.filter(t => t.progress === s).length
  const metrics = { total: tasks.length, completed: status("Completed"), inProgress: status("In Progress"), notStarted: status("Not Started") + status(null), important: tasks.filter(t => t.important).length, overdue: tasks.filter(t => t.overdue).length }
  const progressData = [{ name: "Completed", value: metrics.completed, fill: "#22c55e" }, { name: "In Progress", value: metrics.inProgress, fill: "#3b82f6" }, { name: "Not Started", value: metrics.notStarted, fill: "#94a3b8" }]
  const map = new Map<string, AssigneeWorkload>()
  for (const task of tasks) {
    const entry = map.get(task.assignee) || { assignee: task.assignee, total: 0, completed: 0, inProgress: 0, notStarted: 0 }
    entry.total++
    if (task.progress === "Completed") entry.completed++
    else if (task.progress === "In Progress") entry.inProgress++
    else entry.notStarted++
    map.set(task.assignee, entry)
  }
  return { tasks, metrics, progressData, workloadData: [...map.values()].sort((a,b)=>b.total-a.total), importantTasks: tasks.filter(t => t.important) }
}
const localStore = () => createTaskStore(window.sessionStorage)
const changed = () => window.dispatchEvent(new Event(TASK_EVENT))
export function getDashboardData() { return summarize(localStore().list()) }
export async function updateTask(taskId: string, updates: UpdateTaskInput) { localStore().update(taskId, updates); changed() }
export function createTask(updates: UpdateTaskInput) { localStore().create(updates); changed() }
export function deleteTask(taskId: string) { localStore().delete(taskId); changed() }
export function clearTasks() { localStore().clear(); changed() }
