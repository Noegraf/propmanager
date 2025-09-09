import { Component, type OnInit, inject, signal, computed } from "@angular/core"
import { CommonModule } from "@angular/common"
import { RouterModule, Router } from "@angular/router"
import { FormBuilder, type FormGroup, ReactiveFormsModule } from "@angular/forms"
import { MatCardModule } from "@angular/material/card"
import { MatButtonModule } from "@angular/material/button"
import { MatIconModule } from "@angular/material/icon"
import { MatChipsModule } from "@angular/material/chips"
import { MatMenuModule } from "@angular/material/menu"
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner"
import { MatFormFieldModule } from "@angular/material/form-field"
import { MatInputModule } from "@angular/material/input"
import { MatSelectModule } from "@angular/material/select"
import { MatDatepickerModule } from "@angular/material/datepicker"
import { MatNativeDateModule } from "@angular/material/core"
import { MatSnackBar } from "@angular/material/snack-bar"
import { MatDialog } from "@angular/material/dialog"
import { MatTooltipModule } from "@angular/material/tooltip"
import { MatDividerModule } from "@angular/material/divider"
import { MatProgressBarModule } from "@angular/material/progress-bar"
import { MatTabsModule } from "@angular/material/tabs"
import { MatBadgeModule } from "@angular/material/badge"

import { ReservationService } from "../../../core/services/reservation.service"
import { PropertyService } from "../../../core/services/property.service"
import { LoggerService } from "../../../core/services/logger.service"
import type { ReservationWithDetails, Reservation } from "../../../models/reservation.model"
import type { Property } from "../../../models/property.model"

interface ReservationStats {
  total: number
  pendiente: number
  parcial: number
  pagado: number
  totalRevenue: number
}

@Component({
  selector: "app-reservations-list",
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatMenuModule,
    MatProgressSpinnerModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatTabsModule,
    MatTooltipModule,
    MatDividerModule,
    MatProgressBarModule,
    MatBadgeModule,
  ],
  templateUrl: "./list.component.html",
  styleUrls: ["./list.component.scss"],
})
export class ListComponent implements OnInit {
  private reservationService = inject(ReservationService)
  private propertyService = inject(PropertyService)
  private logger = inject(LoggerService)
  private snackBar = inject(MatSnackBar)
  private dialog = inject(MatDialog)
  private fb = inject(FormBuilder)
  private router = inject(Router)

  // Signals
  allReservations = signal<ReservationWithDetails[]>([])
  properties = signal<Property[]>([])
  loading = signal(false)
  selectedTab = signal(0)
  searchTerm = signal("")
  propertyFilter = signal<string | null>("")
startDateFilter = signal<Date | null>(null)
endDateFilter = signal<Date | null>(null)
minAmountFilter = signal<number | null>(null)
maxAmountFilter = signal<number | null>(null)



  // Forms
  filtersForm: FormGroup

  // Computed values
  stats = computed(() => {
    const reservations = this.allReservations()
    return {
      total: reservations.length,
      pendiente: reservations.filter((r) => r.paymentStatus === "pendiente").length,
      parcial: reservations.filter((r) => r.paymentStatus === "parcial").length,
      pagado: reservations.filter((r) => r.paymentStatus === "pagado").length,
      totalRevenue: reservations.filter((r) => r.pricing).reduce((sum, r) => sum + (r.pricing?.totalAmount || 0), 0),
    }
  })

  filteredReservations = computed(() => {
     let reservations = this.allReservations()
  const search = this.searchTerm().toLowerCase()
  const selectedTabIndex = this.selectedTab()
  const propertyId = this.propertyFilter()
  const startDate = this.startDateFilter()
  const endDate = this.endDateFilter()
  const minAmount = this.minAmountFilter()
  const maxAmount = this.maxAmountFilter()

  // Search filter
  if (search) {
    reservations = reservations.filter(
      (reservation) =>
        reservation.guestInfo.name.toLowerCase().includes(search) ||
        reservation.propertyTitle.toLowerCase().includes(search) ||
        (reservation.guestInfo.email && reservation.guestInfo.email.toLowerCase().includes(search)) ||
        (reservation.guestInfo.phone && reservation.guestInfo.phone.includes(search)),
    )
  }

  // Tab filter
  switch (selectedTabIndex) {
    case 1:
      reservations = reservations.filter((r) => r.paymentStatus === "pendiente")
      break
    case 2:
      reservations = reservations.filter((r) => r.paymentStatus === "parcial")
      break
    case 3:
      reservations = reservations.filter((r) => r.paymentStatus === "pagado")
      break
  }

  // Property filter
  if (propertyId) {
    reservations = reservations.filter((r) => r.propertyId === propertyId)
  }

  // Date filters
  if (startDate) {
    reservations = reservations.filter((r) => new Date(r.startDate) >= startDate)
  }
  if (endDate) {
    reservations = reservations.filter((r) => new Date(r.endDate) <= endDate)
  }

  // Amount filters
  if (minAmount != null) {
    reservations = reservations.filter((r) => (r.pricing?.totalAmount || 0) >= minAmount)
  }
  if (maxAmount != null) {
    reservations = reservations.filter((r) => (r.pricing?.totalAmount || 0) <= maxAmount)
  }

  // Sort by creation date
  return reservations.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
})

  constructor() {
    this.filtersForm = this.fb.group({
      search: [""],
      propertyId: [""],
      startDate: [""],
      endDate: [""],
      minAmount: [""],
      maxAmount: [""],
    })

    // Subscribe to search changes
    this.filtersForm.get("search")?.valueChanges.subscribe((value) => {
      this.searchTerm.set(value || "")
    })
  }

  

  ngOnInit(): void {
    this.loadData()
  }

  private loadData(): void {
    this.loading.set(true)

    // Load reservations with details
    this.reservationService.getReservations().subscribe({
      next: (reservations: Reservation[]) => {
        this.processReservations(reservations)
        this.loading.set(false)
      },
      error: (error: any) => {
        this.logger.error("Error loading reservations", error)
        this.loading.set(false)
        this.snackBar.open("Error cargando reservas", "Cerrar", { duration: 3000 })
      },
    })

    // Load properties
    this.propertyService.getProperties().subscribe({
      next: (properties: Property[]) => {
        this.properties.set(properties)
      },
      error: (error: any) => {
        this.logger.error("Error loading properties", error)
      },
    })
  }

  private processReservations(reservations: Reservation[]): void {
    const properties = this.properties()
    const reservationsWithDetails: ReservationWithDetails[] = reservations.map((reservation) => {
      const property = properties.find((p) => p.id === reservation.propertyId)
      const nights = Math.ceil(
        (new Date(reservation.endDate).getTime() - new Date(reservation.startDate).getTime()) / (1000 * 60 * 60 * 24),
      )
      const daysUntilCheckIn = Math.ceil(
        (new Date(reservation.startDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24),
      )

      return {
        ...reservation,
        propertyName: property?.title || "Propiedad no encontrada",
        propertyTitle: property?.title || "Propiedad no encontrada",
        propertyLocation: property?.location?.city || "Ubicación no disponible",
        totalPayments: 0,
        pendingPayments: 0,
        paymentProgress: 0,
        taskProgress: 0,
        daysUntilCheckIn,
        nights,
        isActive: reservation.status === "confirmada" || reservation.status === "en_curso",
      }
    })

    this.allReservations.set(reservationsWithDetails)
  }

  // Tab methods
  onTabChange(index: number): void {
    this.selectedTab.set(index)
  }

  // Navigation methods
  createNewReservation(): void {
    this.router.navigate(["/reservas/nueva"])
  }

  viewDetails(reservationId: string): void {
    this.router.navigate(["/reservas", reservationId])
  }

  editReservation(reservationId: string): void {
    this.router.navigate(["/reservas", reservationId, "editar"])
  }

  managePayments(reservationId: string): void {
    this.router.navigate(["/reservas", reservationId, "pagos"])
  }

  // Action methods
  updatePaymentStatus(reservation: ReservationWithDetails, newStatus: string): void {
    if (reservation.id) {
      this.reservationService.updatePaymentStatus(reservation.id, newStatus as any).subscribe({
        next: () => {
          this.snackBar.open("Estado de pago actualizado", "Cerrar", { duration: 3000 })
          this.loadData()
        },
        error: (error: any) => {
          this.logger.error("Error updating payment status", error)
          this.snackBar.open("Error al actualizar el estado", "Cerrar", { duration: 3000 })
        },
      })
    }
  }

  cancelReservation(reservation: ReservationWithDetails): void {
    if (confirm("¿Estás seguro de que quieres cancelar esta reserva?")) {
      if (reservation.id) {
        this.reservationService.cancelReservation(reservation.id).subscribe({
          next: () => {
            this.snackBar.open("Reserva cancelada", "Cerrar", { duration: 3000 })
            this.loadData()
          },
          error: (error: any) => {
            this.logger.error("Error cancelling reservation", error)
            this.snackBar.open("Error al cancelar la reserva", "Cerrar", { duration: 3000 })
          },
        })
      }
    }
  }

  // Utility methods
  getReservationId(id: string | undefined): string {
    if (!id) return "N/A"
    return id.slice(-6).toUpperCase()
  }

  formatDateRange(startDate: Date, endDate: Date): string {
    const start = new Date(startDate).toLocaleDateString("es-ES", {
      day: "numeric",
      month: "short",
    })
    const end = new Date(endDate).toLocaleDateString("es-ES", {
      day: "numeric",
      month: "short",
    })
    return `${start} - ${end}`
  }

  calculateNights(startDate: Date, endDate: Date): number {
    const diffTime = Math.abs(new Date(endDate).getTime() - new Date(startDate).getTime())
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: "ARS",
    }).format(amount)
  }

  getStatusColor(status: string): string {
    const colors = {
      pendiente: "warn",
      parcial: "accent",
      pagado: "primary",
      confirmada: "primary",
      cancelada: "warn",
    }
    return colors[status as keyof typeof colors] || "basic"
  }

  getStatusLabel(status: string): string {
    const labels = {
      pendiente: "Pendiente",
      parcial: "Parcial",
      pagado: "Pagado",
      confirmada: "Confirmada",
      cancelada: "Cancelada",
    }
    return labels[status as keyof typeof labels] || status
  }

  getProgressColor(progress: number): string {
    if (progress >= 100) return "primary"
    if (progress >= 50) return "accent"
    return "warn"
  }

  getDaysUntilText(days: number): string {
    if (days < 0) return "Pasado"
    if (days === 0) return "Hoy"
    if (days === 1) return "Mañana"
    return `${days} días`
  }

  openWhatsApp(phone: string): void {
    if (phone) {
      const cleanPhone = phone.replace(/\D/g, "")
      const whatsappUrl = `https://wa.me/${cleanPhone}`
      window.open(whatsappUrl, "_blank")
    }
  }

  trackByReservationId(index: number, reservation: ReservationWithDetails): string {
    return reservation.id || index.toString()
  }
}
