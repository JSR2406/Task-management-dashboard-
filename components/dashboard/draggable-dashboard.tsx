"use client"

import { useState, useCallback, useEffect, type ReactNode, type DragEvent } from "react"
import { GripVertical } from "lucide-react"
import { cn } from "@/lib/utils"

interface DashboardModule {
  id: string
  title: string
  content: ReactNode
  size: "full" | "half" | "metrics"
}

interface DraggableDashboardProps {
  modules: DashboardModule[]
}

const LAYOUT_STORAGE_KEY = "dashboard-layout-order"

export function DraggableDashboard({ modules: initialModules }: DraggableDashboardProps) {
  const [modules, setModules] = useState<DashboardModule[]>(initialModules)
  const [draggedId, setDraggedId] = useState<string | null>(null)
  const [dragOverId, setDragOverId] = useState<string | null>(null)
  const [isInitialized, setIsInitialized] = useState(false)

  useEffect(() => {
    let savedOrder: string | null = null
    try { savedOrder = sessionStorage.getItem(LAYOUT_STORAGE_KEY) } catch {}
    if (savedOrder) {
      try {
        const orderIds: string[] = JSON.parse(savedOrder)
        // Reorder modules based on saved order
        const reorderedModules = orderIds
          .map((id) => initialModules.find((m) => m.id === id))
          .filter((m): m is DashboardModule => m !== undefined)

        // Add any new modules that weren't in saved order
        const newModules = initialModules.filter((m) => !orderIds.includes(m.id))

        setModules([...reorderedModules, ...newModules])
      } catch {
        setModules(initialModules)
      }
    }
    setIsInitialized(true)
  }, [initialModules])

  useEffect(() => {
    if (isInitialized) {
      const orderIds = modules.map((m) => m.id)
      try { sessionStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(orderIds)) } catch {}
    }
  }, [modules, isInitialized])

  const handleDragStart = useCallback((e: DragEvent<HTMLDivElement>, id: string) => {
    setDraggedId(id)
    e.dataTransfer.effectAllowed = "move"
    e.dataTransfer.setData("text/plain", id)
  }, [])

  const handleDragEnd = useCallback(() => {
    setDraggedId(null)
    setDragOverId(null)
  }, [])

  const handleDragOver = useCallback(
    (e: DragEvent<HTMLDivElement>, id: string) => {
      e.preventDefault()
      e.dataTransfer.dropEffect = "move"
      if (id !== draggedId) {
        setDragOverId(id)
      }
    },
    [draggedId],
  )

  const handleDragLeave = useCallback(() => {
    setDragOverId(null)
  }, [])

  const handleDrop = useCallback((e: DragEvent<HTMLDivElement>, targetId: string) => {
    e.preventDefault()
    const sourceId = e.dataTransfer.getData("text/plain")

    if (sourceId === targetId) {
      setDragOverId(null)
      return
    }

    setModules((prev) => {
      const sourceIndex = prev.findIndex((m) => m.id === sourceId)
      const targetIndex = prev.findIndex((m) => m.id === targetId)

      if (sourceIndex === -1 || targetIndex === -1) return prev

      const newModules = [...prev]
      const [removed] = newModules.splice(sourceIndex, 1)
      newModules.splice(targetIndex, 0, removed)

      return newModules
    })

    setDragOverId(null)
  }, [])

  return (
    <div className="grid gap-4">
      {modules.map((module) => (
        <div
          key={module.id}
          draggable
          onDragStart={(e) => handleDragStart(e, module.id)}
          onDragEnd={handleDragEnd}
          onDragOver={(e) => handleDragOver(e, module.id)}
          onDragLeave={handleDragLeave}
          onDrop={(e) => handleDrop(e, module.id)}
          className={cn(
            "relative group transition-all duration-200",
            draggedId === module.id && "opacity-50 scale-[0.98]",
            dragOverId === module.id && "ring-2 ring-blue-500 ring-offset-2 ring-offset-background rounded-lg",
            module.size === "full" && "col-span-full",
            module.size === "metrics" && "col-span-full",
          )}
        >
          {/* Drag Handle */}
          <div className="absolute -left-2 top-1/2 -translate-y-1/2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="bg-card border border-border rounded-md p-1 shadow-sm cursor-grab active:cursor-grabbing">
              <GripVertical className="h-4 w-4 text-muted-foreground" />
            </div>
          </div>

          {/* Module Content */}
          <div className="cursor-default">{module.content}</div>
        </div>
      ))}
    </div>
  )
}
