import { Component, type OnInit, inject, signal, computed } from "@angular/core"
import { CommonModule } from "@angular/common"
import { ActivatedRoute, Router } from "@angular/router"
import { MatCardModule } from "@angular/material/card"
import { MatButtonModule } from "@angular/material/button"
import { MatIconModule } from "@angular/material/icon"
import { MatChipsModule } from "@angular/material/chips"
import { MatProgressBarModule } from "@angular/material/progress-bar"
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner"
import { MatCheckboxModule } from "@angular/material/checkbox"
import { MatMenuModule } from "@angular/material/menu"
import { MatDividerModule } from "@angular/material/divider"
import { MatSnackBar } from "@angular/material/snack-bar"

import { TaskService } from "../../../core/services/task.service"
import { PropertyService } from "../../../core/services/property.service"
import { ReservationService } from "../../../core/services/reservation.service"
import { LoggerService } from "../../../core/services/logger.service"
import type { Task, TaskStatus, TaskType, TaskPriority } from "../../../models/task.model"
import type { Property } from "../../../models/property.model"
import type { Reservation } from "../../../models/reservation.model"

@Component({
  selector: "app-task-detail",
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressBarModule,
    MatProgressSpinnerModule,
    MatCheckboxModule,
    MatMenuModule,
    MatDividerModule,
  ],
  templateUrl: "./task-detail.component.html",
  styleUrls: ["./task-detail.component.scss"],
})
export class TaskDetailComponent implements OnInit {
  private route = inject(ActivatedRoute)
  private router = inject(Router)
  private taskService = inject(TaskService)
  private propertyService = inject(PropertyService)
  private reservationService = inject(ReservationService)
  private logger = inject(LoggerService)
  private snackBar = inject(MatSnackBar)

  // Signals
  task = signal<Task | null>(null)
  property = signal<Property | null>(null)
  reservation = signal<Reservation | null>(null)
  loading = signal(true)
  error = signal<string | null>(null)

  // Computed values
  isOverdue = computed(() => {
    const taskData = this.task()
    if (!taskData || taskData.status === "completada") return false
    return new Date(taskData.dueDate) < new Date()
  })

  ngOnInit(): void {
    const taskId = this.route.snapshot.paramMap.get("id")
    if (taskId) {
      this.loadTask(taskId)
    } else {
      this.error.set("ID de tarea no válido")
      this.loading.set(false)
    }
  }

  private loadTask(taskId: string): void {
    this.loading.set(true)
    this.error.set(null)

    this.taskService.getTaskById(taskId).subscribe({
      next: (task: Task | null) => {
        if (task) {
          this.task.set(task)
          this.loadRelatedData(task)
        } else {
          this.error.set("Tarea no encontrada")
        }
        this.loading.set(false)
      },
      error: (error: any) => {
        this.logger.error("Error loading task", error)
        this.error.set("Error al cargar la tarea")
        this.loading.set(false)
      },
    })
  }

  private loadRelatedData(task: Task): void {
    // Load property
    if (task.propertyId) {
      this.propertyService.getProperty(task.propertyId).subscribe({
        next: (property: Property | null) => {
          this.property.set(property)
        },
        error: (error: any) => {
          this.logger.error("Error loading property", error)
        },
      })
    }

    // Load reservation if exists
    if (task.reservationId) {
      this.reservationService.getReservationById(task.reservationId).subscribe({
        next: (reservation: Reservation | null) => {
          this.reservation.set(reservation)
        },
        error: (error: any) => {
          this.logger.error("Error loading reservation", error)
        },
      })
    }
  }

  getStatusLabel(status: TaskStatus): string {
    const labels: { [key in TaskStatus]: string } = {
      pendiente: "Pendiente",
      en_progreso: "En Progreso",
      completada: "Completada",
      cancelada: "Cancelada",
    }
    return labels[status]
  }

  getStatusColor(status: TaskStatus): string {
    const colors: { [key in TaskStatus]: string } = {
      pendiente: "#ff9800",
      en_progreso: "#2196f3",
      completada: "#4caf50",
      cancelada: "#f44336",
    }
    return colors[status]
  }

  getPriorityLabel(priority: TaskPriority): string {
    const labels: { [key in TaskPriority]: string } = {
      baja: "Baja",
      media: "Media",
      alta: "Alta",
      urgente: "Urgente",
    }
    return labels[priority]
  }

  getPriorityColor(priority: TaskPriority): string {
    const colors: { [key in TaskPriority]: string } = {
      baja: "#4caf50",
      media: "#ff9800",
      alta: "#f44336",
      urgente: "#9c27b0",
    }
    return colors[priority]
  }

  getTypeLabel(type: TaskType): string {
    const labels: { [key in TaskType]: string } = {
      limpieza: "Limpieza",
      mantenimiento: "Mantenimiento",
      checkin: "Check-in",
      checkout: "Check-out",
      inspeccion: "Inspección",
    }
    return labels[type]
  }

  getTypeIcon(type: TaskType): string {
    const icons: { [key in TaskType]: string } = {
      limpieza: "cleaning_services",
      mantenimiento: "build",
      checkin: "login",
      checkout: "logout",
      inspeccion: "search",
    }
    return icons[type]
  }

  getCompletedItems(): number {
    const taskData = this.task()
    if (!taskData?.checklist) return 0
    return taskData.checklist.filter((item) => item.completed).length
  }

  getProgressPercentage(): number {
    const taskData = this.task()
    if (!taskData?.checklist || taskData.checklist.length === 0) return 0
    const completed = this.getCompletedItems()
    return (completed / taskData.checklist.length) * 100
  }

  getProgressColor(progress: number): string {
    if (progress >= 100) return "primary"
    if (progress >= 50) return "accent"
    return "warn"
  }

  toggleChecklistItem(index: number): void {
    const taskData = this.task()
    if (!taskData?.checklist || taskData.status === "completada") return

    const updatedChecklist = [...taskData.checklist]
    updatedChecklist[index] = {
      ...updatedChecklist[index],
      completed: !updatedChecklist[index].completed,
    }

    const updatedTask = {
      ...taskData,
      checklist: updatedChecklist,
      updatedAt: new Date(),
    }

    this.task.set(updatedTask)

    // Update in backend
    this.taskService.updateTask(taskData.id!, { checklist: updatedChecklist }).subscribe({
      next: () => {
        this.snackBar.open("Lista actualizada", "Cerrar", { duration: 2000 })
      },
      error: (error: any) => {
        this.logger.error("Error updating checklist", error)
        this.snackBar.open("Error al actualizar", "Cerrar", { duration: 3000 })
      },
    })
  }

  completeTask(): void {
    const taskData = this.task()
    if (!taskData || taskData.status === "completada") return

    this.taskService
      .updateTask(taskData.id!, {
        status: "completada",
        completedAt: new Date(),
      })
      .subscribe({
        next: () => {
          const updatedTask = { ...taskData, status: "completada" as TaskStatus }
          this.task.set(updatedTask)
          this.snackBar.open("Tarea completada", "Cerrar", { duration: 2000 })
        },
        error: (error: any) => {
          this.logger.error("Error completing task", error)
          this.snackBar.open("Error al completar tarea", "Cerrar", { duration: 3000 })
        },
      })
  }

  editTask(): void {
    const taskData = this.task()
    if (taskData?.id) {
      this.router.navigate(["/tareas", taskData.id, "editar"])
    }
  }

  duplicateTask(): void {
    const taskData = this.task()
    if (!taskData) return

    const duplicatedTask = {
      ...taskData,
      id: undefined,
      title: `${taskData.title} (Copia)`,
      status: "pendiente" as TaskStatus,
      completedAt: undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    this.taskService.createTask(duplicatedTask).subscribe({
      next: (newTaskId: string) => {
        this.snackBar.open("Tarea duplicada", "Cerrar", { duration: 2000 })
        this.router.navigate(["/tareas", newTaskId])
      },
      error: (error: any) => {
        this.logger.error("Error duplicating task", error)
        this.snackBar.open("Error al duplicar tarea", "Cerrar", { duration: 3000 })
      },
    })
  }

  deleteTask(): void {
    const taskData = this.task()
    if (!taskData?.id) return

    if (confirm("¿Estás seguro de que quieres eliminar esta tarea?")) {
      this.taskService.deleteTask(taskData.id).subscribe({
        next: () => {
          this.snackBar.open("Tarea eliminada", "Cerrar", { duration: 2000 })
          this.router.navigate(["/tareas"])
        },
        error: (error: any) => {
          this.logger.error("Error deleting task", error)
          this.snackBar.open("Error al eliminar tarea", "Cerrar", { duration: 3000 })
        },
      })
    }
  }

  getReservationName(reservationId: string): string {
    const reservationData = this.reservation()
    return reservationData
      ? `${reservationData.guestInfo.name} - ${this.formatDate(reservationData.startDate)}`
      : "Cargando..."
  }

  formatDate(date: Date): string {
    return new Intl.DateTimeFormat("es-AR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(new Date(date))
  }

  goBack(): void {
    this.router.navigate(["/tareas"])
  }
}
