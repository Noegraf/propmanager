export type TaskStatus = "pendiente" | "en_progreso" | "completada" | "cancelada"
export type TaskType = "limpieza" | "mantenimiento" | "checkin" | "checkout" | "inspeccion"
export type TaskPriority = "baja" | "media" | "alta" | "urgente"

export interface TaskChecklistItem {
  id: string
  description: string
  completed: boolean
}

export interface Task {
  id?: string
  title: string
  description?: string
  type: TaskType
  status: TaskStatus
  priority: TaskPriority
  propertyId: string
  reservationId?: string
  assignedTo?: string
  dueDate: Date
  completedAt?: Date
  estimatedDuration?: number
  actualDuration?: number
  checklist?: TaskChecklistItem[]
  notes?: string
  createdAt: Date
  updatedAt: Date
}

export interface CreateTaskRequest {
  title: string
  description?: string
  type: TaskType
  status: TaskStatus
  priority: TaskPriority
  propertyId: string
  reservationId?: string
  assignedTo?: string
  dueDate: Date
  checklist?: TaskChecklistItem[]
  notes?: string
}

export interface UpdateTaskRequest {
  title?: string
  description?: string
  type?: TaskType
  status?: TaskStatus
  priority?: TaskPriority
  assignedTo?: string
  dueDate?: Date
  checklist?: TaskChecklistItem[]
  notes?: string
}
