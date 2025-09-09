import { Component, type OnInit, inject, signal, computed } from "@angular/core"
import { CommonModule } from "@angular/common"
import { RouterModule } from "@angular/router"
import { MatButtonModule } from "@angular/material/button"
import { MatIconModule } from "@angular/material/icon"
import { MatTableModule } from "@angular/material/table"
import { MatSortModule } from "@angular/material/sort"
import { MatChipsModule } from "@angular/material/chips"
import { MatMenuModule } from "@angular/material/menu"
import { MatProgressBarModule } from "@angular/material/progress-bar"
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner"
import { MatFormFieldModule } from "@angular/material/form-field"
import { MatInputModule } from "@angular/material/input"
import { MatSelectModule } from "@angular/material/select"
import { MatCardModule } from "@angular/material/card"
import { MatSnackBar } from "@angular/material/snack-bar"
import { MatDialog } from "@angular/material/dialog"

import { TaskService } from "../../../core/services/task.service"
import { TaskFormComponent } from "../task-form/task-form.component"
import type { Task } from "../../../models/task.model"

@Component({
  selector: "app-task-list",
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatSortModule,
    MatChipsModule,
    MatMenuModule,
    MatProgressBarModule,
    MatProgressSpinnerModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCardModule,
  ],
  templateUrl: "./task-list.component.html",
  styleUrls: ["./task-list.component.scss"],
})
export class TaskListComponent implements OnInit {
  private taskService = inject(TaskService)
  private dialog = inject(MatDialog)
  private snackBar = inject(MatSnackBar)

  tasks = signal<Task[]>([])
  loading = signal(true)
  error = signal("")
  searchTerm = signal("")
  statusFilter = signal("all")
  priorityFilter = signal("all")
  typeFilter = signal("all")

  displayedColumns = ["title", "type", "status", "priority", "dueDate", "progress", "actions"]

  statusOptions = [
    { value: "all", label: "Todos" },
    { value: "pendiente", label: "Pendiente" },
    { value: "en_progreso", label: "En Progreso" },
    { value: "completada", label: "Completada" },
  ]

  priorityOptions = [
    { value: "all", label: "Todas" },
    { value: "baja", label: "Baja" },
    { value: "media", label: "Media" },
    { value: "alta", label: "Alta" },
    { value: "urgente", label: "Urgente" },
  ]

  typeOptions = [
    { value: "all", label: "Todos" },
    { value: "limpieza", label: "Limpieza" },
    { value: "mantenimiento", label: "Mantenimiento" },
    { value: "checkin", label: "Check-in" },
    { value: "checkout", label: "Check-out" },
    { value: "inspeccion", label: "Inspección" },
  ]

  filteredTasks = computed(() => {
    let filtered = this.tasks()

    const search = this.searchTerm().toLowerCase()
    if (search) {
      filtered = filtered.filter(
        (task) =>
          task.title.toLowerCase().includes(search) ||
          (task.description && task.description.toLowerCase().includes(search)) ||
          task.type.toLowerCase().includes(search),
      )
    }

    if (this.statusFilter() !== "all") {
      filtered = filtered.filter((task) => task.status === this.statusFilter())
    }

    if (this.priorityFilter() !== "all") {
      filtered = filtered.filter((task) => task.priority === this.priorityFilter())
    }

    if (this.typeFilter() !== "all") {
      filtered = filtered.filter((task) => task.type === this.typeFilter())
    }

    return filtered
  })

  taskStats = computed(() => {
    const allTasks = this.tasks()
    const now = new Date()

    return {
      total: allTasks.length,
      pending: allTasks.filter((t) => t.status === "pendiente").length,
      inProgress: allTasks.filter((t) => t.status === "en_progreso").length,
      completed: allTasks.filter((t) => t.status === "completada").length,
      overdue: allTasks.filter((t) => t.dueDate && new Date(t.dueDate) < now && t.status !== "completada").length,
    }
  })

  ngOnInit(): void {
    this.loadTasks()
  }

  private loadTasks(): void {
    this.loading.set(true)
    this.taskService.getTasks().subscribe({
      next: (tasks) => {
        this.tasks.set(tasks)
        this.loading.set(false)
      },
      error: (error: any) => {
        console.error("Error loading tasks:", error)
        this.error.set("Error cargando las tareas")
        this.loading.set(false)
      },
    })
  }

  refreshTasks(): void {
    this.loadTasks()
  }

  createTask(): void {
    const dialogRef = this.dialog.open(TaskFormComponent, {
      width: "600px",
      data: { mode: "create" },
    })

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadTasks()
      }
    })
  }

  editTask(task: Task): void {
    const dialogRef = this.dialog.open(TaskFormComponent, {
      width: "600px",
      data: { mode: "edit", task },
    })

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadTasks()
      }
    })
  }

  completeTask(task: Task): void {
    if (!task.id) return

    this.taskService.completeTask(task.id).subscribe({
      next: () => {
        this.snackBar.open("Tarea completada", "Cerrar", { duration: 3000 })
        this.loadTasks()
      },
      error: (error: any) => {
        console.error("Error completing task:", error)
        this.snackBar.open("Error al completar la tarea", "Cerrar", { duration: 3000 })
      },
    })
  }

  deleteTask(task: Task): void {
    if (!task.id) return

    if (confirm(`¿Estás seguro de que quieres eliminar la tarea "${task.title}"?`)) {
      this.taskService.deleteTask(task.id).subscribe({
        next: () => {
          this.snackBar.open("Tarea eliminada exitosamente", "Cerrar", { duration: 3000 })
          this.loadTasks()
        },
        error: (error: any) => {
          console.error("Error deleting task:", error)
          this.snackBar.open("Error al eliminar la tarea", "Cerrar", { duration: 3000 })
        },
      })
    }
  }

  onSearchChange(value: string): void {
    this.searchTerm.set(value)
  }

  onStatusFilterChange(value: string): void {
    this.statusFilter.set(value)
  }

  onPriorityFilterChange(value: string): void {
    this.priorityFilter.set(value)
  }

  onTypeFilterChange(value: string): void {
    this.typeFilter.set(value)
  }

  clearFilters(): void {
    this.searchTerm.set("")
    this.statusFilter.set("all")
    this.priorityFilter.set("all")
    this.typeFilter.set("all")
  }

  getInputValue(event: Event): string {
    const target = event.target as HTMLInputElement
    return target?.value || ""
  }

  getStatusColor(status: string): string {
    const colors = {
      pendiente: "#ff9800",
      en_progreso: "#2196f3",
      completada: "#4caf50",
    }
    return colors[status as keyof typeof colors] || "#757575"
  }

  getPriorityColor(priority: string): string {
    const colors = {
      baja: "#4caf50",
      media: "#ff9800",
      alta: "#f44336",
      urgente: "#9c27b0",
    }
    return colors[priority as keyof typeof colors] || "#757575"
  }

  getTypeIcon(type: string): string {
    const icons = {
      limpieza: "cleaning_services",
      mantenimiento: "build",
      checkin: "login",
      checkout: "logout",
      inspeccion: "search",
    }
    return icons[type as keyof typeof icons] || "task"
  }

  isOverdue(task: Task): boolean {
    if (!task.dueDate || task.status === "completada") return false
    return new Date(task.dueDate) < new Date()
  }

  getTaskProgress(task: Task): number {
    if (!task.checklist || task.checklist.length === 0) return 0
    const completed = task.checklist!.filter((item: any) => item.completed).length
    return (completed / task.checklist.length) * 100
  }

  getCompletedChecklistItems(task: Task): number {
    if (!task.checklist) return 0
    return task.checklist!.filter((item: any) => item.completed).length
  }

  getDaysUntilDue(task: Task): number {
    if (!task.dueDate) return 0
    const today = new Date()
    const dueDate = new Date(task.dueDate)
    const diffTime = dueDate.getTime() - today.getTime()
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })
  }

  // Expose Math for template
  Math = Math
}
