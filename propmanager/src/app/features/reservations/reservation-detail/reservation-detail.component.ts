import { Component, type OnInit, inject, signal } from "@angular/core"
import { CommonModule } from "@angular/common"
import { ActivatedRoute, Router } from "@angular/router"
import { MatCardModule } from "@angular/material/card"
import { MatButtonModule } from "@angular/material/button"
import { MatIconModule } from "@angular/material/icon"
import { MatChipsModule } from "@angular/material/chips"
import { MatProgressBarModule } from "@angular/material/progress-bar"
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner"
import { MatMenuModule } from "@angular/material/menu"
import { MatDividerModule } from "@angular/material/divider"
import { MatSnackBar } from "@angular/material/snack-bar"

import { ReservationService } from "../../../core/services/reservation.service"
import { PropertyService } from "../../../core/services/property.service"
import { TaskService } from "../../../core/services/task.service"
import { PaymentsService } from "../../../core/services/payments.service"
import { LoggerService } from "../../../core/services/logger.service"
import type { Reservation } from "../../../models/reservation.model"
import type { Property } from "../../../models/property.model"
import type { Task } from "../../../models/task.model"
import type { Payment } from "../../../models/payment.model"

@Component({
  selector: "app-reservation-detail",
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressBarModule,
    MatProgressSpinnerModule,
    MatMenuModule,
    MatDividerModule,
  ],
  templateUrl: "./reservation-detail.component.html",
  styleUrls: ["./reservation-detail.component.scss"],
})
export class ReservationDetailComponent implements OnInit {
  protected route = inject(ActivatedRoute)
  private router = inject(Router)
  private reservationService = inject(ReservationService)
  private propertyService = inject(PropertyService)
  private taskService = inject(TaskService)
  private paymentsService = inject(PaymentsService)
  private logger = inject(LoggerService)
  private snackBar = inject(MatSnackBar)

  reservation = signal<Reservation | null>(null)
  property = signal<Property | null>(null)
  tasks = signal<Task[]>([])
  payments = signal<Payment[]>([])
  loading = signal(true)
  error = signal("")

  ngOnInit(): void {
    const reservationId = this.route.snapshot.paramMap.get("id")
    if (reservationId) {
      this.loadReservation(reservationId)
    } else {
      this.error.set("ID de reserva no válido")
      this.loading.set(false)
    }
  }

  loadReservation(id: string): void {
    this.reservationService.getReservationById(id).subscribe({
      next: (reservation: Reservation | null) => {
        if (reservation) {
          this.reservation.set(reservation)
          this.loadProperty(reservation.propertyId)
          this.loadTasks(id)
          this.loadPayments(id)
        } else {
          this.error.set("Reserva no encontrada")
        }
        this.loading.set(false)
      },
      error: (error: any) => {
        this.logger.error("Error loading reservation", error)
        this.error.set("Error cargando la reserva")
        this.loading.set(false)
      },
    })
  }

  private loadProperty(propertyId: string): void {
    this.propertyService.getProperty(propertyId).subscribe({
      next: (property: Property | null) => {
        this.property.set(property)
      },
      error: (error: any) => {
        this.logger.error("Error loading property", error)
      },
    })
  }

  private loadTasks(reservationId: string): void {
    this.taskService.getTasksByReservationId(reservationId).subscribe({
      next: (tasks: Task[]) => {
        this.tasks.set(tasks)
      },
      error: (error: any) => {
        this.logger.error("Error loading tasks", error)
      },
    })
  }

  private loadPayments(reservationId: string): void {
    this.paymentsService.getPaymentsByReservation(reservationId).subscribe({
      next: (payments: Payment[]) => {
        this.payments.set(payments)
      },
      error: (error: any) => {
        this.logger.error("Error loading payments", error)
      },
    })
  }

  getReservationId(): string {
    return this.reservation()?.id?.slice(-6) || "N/A"
  }

  getGuestName(): string {
    const reservation = this.reservation()
    return reservation?.guestInfo?.name || "N/A"
  }

  getPropertyName(propertyId: string): string {
    const prop = this.property()
    return prop?.title || "Propiedad no encontrada"
  }

  calculateNights(): number {
    const reservation = this.reservation()
    if (!reservation) return 0

    const startDate = reservation.startDate
    const endDate = reservation.endDate

    if (!startDate || !endDate) return 0

    const start = new Date(startDate)
    const end = new Date(endDate)
    const diffTime = Math.abs(end.getTime() - start.getTime())
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  }

  getTaskProgress(): number {
    const allTasks = this.tasks()
    if (allTasks.length === 0) return 0
    const completedTasks = allTasks.filter((task) => task.status === "completada").length
    return (completedTasks / allTasks.length) * 100
  }

  getPaymentProgress(): number {
    const reservation = this.reservation()
    if (!reservation?.pricing) return 0
    const total = reservation.pricing.totalAmount || 0
    const paid = this.payments().reduce((sum, p) => sum + p.paidAmount, 0)
    return total > 0 ? (paid / total) * 100 : 0
  }

  getStatusColor(status: string): string {
    const colors: { [key: string]: string } = {
      confirmada: "primary",
      pendiente: "warn",
      cancelada: "warn",
      completada: "primary",
    }
    return colors[status] || "basic"
  }

  getPaymentStatusColor(status: string): string {
    const colors: { [key: string]: string } = {
      pagado: "primary",
      pendiente: "warn",
      vencido: "warn",
    }
    return colors[status] || "basic"
  }

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      confirmada: "Confirmada",
      pendiente: "Pendiente",
      cancelada: "Cancelada",
      completada: "Completada",
    }
    return labels[status] || status
  }

  getPaymentStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      pagado: "Pagado",
      pendiente: "Pendiente",
      vencido: "Vencido",
    }
    return labels[status] || status
  }

  getTaskStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      pendiente: "Pendiente",
      en_progreso: "En Progreso",
      completada: "Completada",
    }
    return labels[status] || status
  }

  getTaskTypeLabel(type: string): string {
    const labels: { [key: string]: string } = {
      limpieza: "Limpieza",
      mantenimiento: "Mantenimiento",
      checkin: "Check-in",
      checkout: "Check-out",
      inspeccion: "Inspección",
    }
    return labels[type] || type
  }

  relatedTasks() {
    return this.tasks()
  }

  relatedPayments() {
    return this.payments()
  }

  formatDate(date: Date | string): string {
    const dateObj = typeof date === "string" ? new Date(date) : date
    return dateObj.toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: "ARS",
    }).format(amount)
  }

  editReservation(): void {
    const reservationId = this.reservation()?.id
    if (reservationId) {
      this.router.navigate(["/reservas", reservationId, "editar"])
    }
  }

  duplicateReservation(): void {
    this.snackBar.open("Funcionalidad en desarrollo", "Cerrar", { duration: 3000 })
  }

  cancelReservation(): void {
    const reservationId = this.reservation()?.id
    if (reservationId && confirm("¿Estás seguro de que quieres cancelar esta reserva?")) {
      this.snackBar.open("Funcionalidad en desarrollo", "Cerrar", { duration: 3000 })
    }
  }

  createTask(): void {
    this.snackBar.open("Funcionalidad en desarrollo", "Cerrar", { duration: 3000 })
  }

  viewTask(taskId: string): void {
    this.router.navigate(["/tareas", taskId])
  }

  editTask(taskId: string): void {
    this.router.navigate(["/tareas", taskId, "editar"])
  }

  addPayment(): void {
    this.snackBar.open("Funcionalidad en desarrollo", "Cerrar", { duration: 3000 })
  }

  goBack(): void {
    this.router.navigate(["/reservas"])
  }
}
