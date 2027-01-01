"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Calendar, User, Clock, CheckCircle2, Circle, Star, FileText, Pencil, Save, X } from "lucide-react"
import type { Task } from "@/app/actions/tasks"
import { updateTask, deleteTask, getDashboardData, TASK_EVENT } from "@/app/actions/tasks"
import { format } from "date-fns"

interface TaskDetailModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  tasks: Task[]
  onTaskUpdated?: () => void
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

function getProgressBadgeStyle(progress: Task["progress"]): string {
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

function TaskEditForm({
  task,
  onSave,
  onCancel,
  saving,
}: {
  task: Task
  onSave: (updates: Partial<Task>) => void
  onCancel: () => void
  saving: boolean
}) {
  const [formData, setFormData] = useState({
    taskSummary: task.taskSummary || "",
    taskDescription: task.taskDescription || "",
    assignee: task.assignee || "",
    startDate: task.startDate?.split("T")[0] || "",
    expectedCompletionDate: task.expectedCompletionDate?.split("T")[0] || "",
    actualCompletionDate: task.actualCompletionDate?.split("T")[0] || "",
    progress: task.progress || "Not Started",
    important: task.important,
    latestProgressUpdate: task.latestProgressUpdate || "",
    notes: task.notes || "",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({
      taskSummary: formData.taskSummary,
      taskDescription: formData.taskDescription,
      assignee: formData.assignee,
      startDate: formData.startDate || null,
      expectedCompletionDate: formData.expectedCompletionDate || null,
      actualCompletionDate: formData.actualCompletionDate || null,
      progress: formData.progress as Task["progress"],
      important: formData.important,
      latestProgressUpdate: formData.latestProgressUpdate,
      notes: formData.notes,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="taskSummary">Task Summary</Label>
          <Input
            id="taskSummary"
            value={formData.taskSummary}
            onChange={(e) => setFormData({ ...formData, taskSummary: e.target.value })}
            placeholder="Task summary"
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="taskDescription">Task Description</Label>
          <Textarea
            id="taskDescription"
            value={formData.taskDescription}
            onChange={(e) => setFormData({ ...formData, taskDescription: e.target.value })}
            placeholder="Task description"
            rows={2}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label htmlFor="assignee">Assignee</Label>
            <Input
              id="assignee"
              value={formData.assignee}
              onChange={(e) => setFormData({ ...formData, assignee: e.target.value })}
              placeholder="Assignee name"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="progress">Progress</Label>
            <Select
              value={formData.progress || "Not Started"}
              onValueChange={(value) => setFormData({ ...formData, progress: value as NonNullable<Task["progress"]> })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Not Started">Not Started</SelectItem>
                <SelectItem value="In Progress">In Progress</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="grid gap-2">
            <Label htmlFor="startDate">Start Date</Label>
            <Input
              id="startDate"
              type="date"
              value={formData.startDate}
              onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="expectedCompletionDate">Expected Completion</Label>
            <Input
              id="expectedCompletionDate"
              type="date"
              value={formData.expectedCompletionDate}
              onChange={(e) => setFormData({ ...formData, expectedCompletionDate: e.target.value })}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="actualCompletionDate">Actual Completion</Label>
            <Input
              id="actualCompletionDate"
              type="date"
              value={formData.actualCompletionDate}
              onChange={(e) => setFormData({ ...formData, actualCompletionDate: e.target.value })}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Checkbox
            id="important"
            checked={formData.important}
            onCheckedChange={(checked) => setFormData({ ...formData, important: checked === true })}
          />
          <Label htmlFor="important" className="cursor-pointer">
            Mark as Important
          </Label>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="latestProgressUpdate">Latest Progress Update</Label>
          <Textarea
            id="latestProgressUpdate"
            value={formData.latestProgressUpdate}
            onChange={(e) => setFormData({ ...formData, latestProgressUpdate: e.target.value })}
            placeholder="Latest progress update"
            rows={2}
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="notes">Notes</Label>
          <Textarea
            id="notes"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="Additional notes"
            rows={2}
          />
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
          <X className="h-4 w-4 mr-1" />
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          <Save className="h-4 w-4 mr-1" />
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  )
}

function TaskViewCard({
  task,
  onEdit, onDelete,
}: {
  task: Task
  onEdit: () => void
  onDelete: () => void
}) {
  return (
    <div
      className={`rounded-lg border p-4 ${
        task.important ? "border-amber-200 bg-amber-50/50" : "border-border bg-card"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2 min-w-0 flex-1">
          {getProgressIcon(task.progress)}
          <div className="min-w-0 flex-1">
            <h4 className="font-medium text-foreground">
              {task.taskSummary || task.taskDescription || "Untitled Task"}
            </h4>
            {task.taskDescription && task.taskSummary && (
              <p className="text-sm text-muted-foreground mt-1">{task.taskDescription}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="ghost" size="sm" onClick={onEdit}>
            <Pencil className="h-4 w-4" />
            <span className="sr-only">Edit task</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={onDelete}>Delete</Button>
          {task.important && (
            <Badge className="text-xs bg-amber-100 text-amber-700 border-amber-200 hover:bg-amber-100">
              <Star className="h-3 w-3 mr-1" />
              Important
            </Badge>
          )}
          {task.progress && (
            <Badge variant="outline" className={`text-xs ${getProgressBadgeStyle(task.progress)}`}>
              {task.progress}
            </Badge>
          )}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-muted-foreground">
        <div className="flex items-center gap-1">
          <User className="h-3.5 w-3.5" />
          <span>{task.assignee}</span>
        </div>
        {task.startDate && (
          <div className="flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            <span>Start: {format(new Date(task.startDate + "T00:00:00"), "MMM d, yyyy")}</span>
          </div>
        )}
        {task.expectedCompletionDate && (
          <div className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            <span>Due: {format(new Date(task.expectedCompletionDate + "T00:00:00"), "MMM d, yyyy")}</span>
          </div>
        )}
        {task.actualCompletionDate && (
          <div className="flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Completed: {format(new Date(task.actualCompletionDate + "T00:00:00"), "MMM d, yyyy")}</span>
          </div>
        )}
      </div>
      {task.latestProgressUpdate && (
        <p className="text-sm text-muted-foreground mt-2 italic border-l-2 border-muted pl-2">
          {task.latestProgressUpdate}
        </p>
      )}
      {task.notes && <p className="text-sm text-muted-foreground mt-2 bg-muted/50 rounded p-2">{task.notes}</p>}
    </div>
  )
}

export function TaskDetailModal({ open, onOpenChange, title, tasks, onTaskUpdated }: TaskDetailModalProps) {
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [visibleTasks, setVisibleTasks] = useState<Task[]>([])
  useEffect(() => {
    if (!open) return
    const refresh = () => {
      try {
        const ids = new Set(tasks.map(t=>t.id))
        setVisibleTasks(getDashboardData().tasks.filter(t=>ids.has(t.id)))
      } catch { setVisibleTasks([]); setError("Local storage is unavailable.") }
    }
    refresh()
    window.addEventListener(TASK_EVENT, refresh)
    return () => window.removeEventListener(TASK_EVENT, refresh)
  }, [open, tasks])

  const handleSave = async (taskId: string, updates: Partial<Task>) => {
    setError("")
    setSaving(true)
    try {
      await updateTask(taskId, updates)
      setEditingTaskId(null)
      onTaskUpdated?.()
    } catch (error) {
      setError("Task was not saved. Check title, field lengths, dates and completion status.")
    } finally {
      setSaving(false)
    }
  }

  const handleClose = (open: boolean) => {
    if (!open) {
      setEditingTaskId(null)
      setError("")
    }
    onOpenChange(open)
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-blue-500" />
            {title}
          </DialogTitle>
          <DialogDescription>
            {visibleTasks.length} task{visibleTasks.length !== 1 ? "s" : ""} found
          </DialogDescription>
        </DialogHeader>
        {error && <p role="alert" className="text-red-600">{error}</p>}
        <ScrollArea className="max-h-[60vh] pr-4">
          {visibleTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
              <p>No tasks to display</p>
            </div>
          ) : (
            <div className="space-y-3">
              {visibleTasks.map((task) => (
                <div key={task.id}>
                  {editingTaskId === task.id ? (
                    <div className="rounded-lg border p-4 bg-card">
                      <TaskEditForm
                        task={task}
                        onSave={(updates) => handleSave(task.id, updates)}
                        onCancel={() => setEditingTaskId(null)}
                        saving={saving}
                      />
                    </div>
                  ) : (
                    <TaskViewCard task={task} onEdit={() => setEditingTaskId(task.id)} onDelete={() => {
                      if (!window.confirm("Delete this local task?")) return
                      try { deleteTask(task.id); setError(""); onTaskUpdated?.() }
                      catch { setError("Task was not deleted.") }
                    }} />
                  )}
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
