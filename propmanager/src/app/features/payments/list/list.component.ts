import { Component, type OnInit, computed, signal, inject } from "@angular/core"
import { CommonModule } from "@angular/common"
import { FormBuilder, type FormGroup, ReactiveFormsModule } from "@angular/forms"
import { Router } from "@angular/router"

import { MatIconModule } from "@angular/material/icon"
import { MatButtonModule } from "@angular/material/button"
import { MatCardModule } from "@angular/material/card"
import { MatTableModule } from "@angular/material/table"
import { MatPaginatorModule } from "@angular/material/paginator"
import { MatSortModule } from "@angular/material/sort"
import { MatInputModule } from "@angular/material/input"
import { MatFormFieldModule } from "@angular/material/form-field"
import { MatSelectModule } from "@angular/material/select"
import { MatChipsModule } from "@angular/material/chips"
import { MatMenuModule } from "@angular/material/menu"
import { MatDialogModule } from "@angular/material/dialog"
import { MatSnackBarModule } from "@angular/material/snack-bar"
import { MatDatepickerModule } from "@angular/material/datepicker"
import { MatNativeDateModule } from "@angular/material/core"
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner"
import { MatDividerModule } from "@angular/material/divider"

import { PaymentsService } from "../../../core/services/payments.service"
import { ReservationService } from "../../../core/services/reservation.service"
import { PropertyService } from "../../../core/services/property.service"
import { LoggerService } from "../../../core/services/logger.service"

import type { Payment, PaymentStatus, PaymentMethod } from "../../../models/payment.model"
import type { Reservation } from "../../../models/reservation.model"
import type { Property } from "../../../models/property.model"

interface PaymentWithDetails extends Payment {
  guestName?: string
  propertyName?: string
  reservationDates?: string
}

@Component({
  selector: "app-payments-list",
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatIconModule,
    MatButtonModule,
    MatCardModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    MatChipsModule,
    MatMenuModule,
    MatDialogModule,
    MatSnackBarModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatProgressSpinnerModule,
    MatDividerModule,
  ],
  templateUrl: "./list.component.html",
  styleUrl: "./list.component.scss",
})
export class PaymentsListComponent implements OnInit {
  private router = inject(Router)
  private paymentsService = inject(PaymentsService)
  private reservationService = inject(ReservationService)
  private propertyService = inject(PropertyService)
  private logger = inject(LoggerService)
  private fb = inject(FormBuilder)

  // Signals
  private payments = signal<Payment[]>([])
  private reservations = signal<Reservation[]>([])
  private properties = signal<Property[]>([])
  searchTerm = signal("")
  statusFilter = signal<PaymentStatus | "all">("all")
  loading = signal(false)

  // Forms
  filtersForm: FormGroup

  // Table configuration
  displayedColumns = ["concept", "guestName", "propertyName", "amount", "paidAmount", "status", "dueDate", "actions"]

  // Payment options
  paymentStatuses = [
    { value: "all", label: "Todos los estados" },
    { value: "pendiente", label: "Pendiente" },
    { value: "pagado", label: "Pagado" },
    { value: "vencido", label: "Vencido" },
    { value: "cancelado", label: "Cancelado" },
  ]

  paymentMethods = [
    { value: "all", label: "Todos los métodos" },
    { value: "efectivo", label: "Efectivo" },
    { value: "transferencia", label: "Transferencia" },
    { value: "tarjeta", label: "Tarjeta" },
    { value: "cheque", label: "Cheque" },
  ]

  constructor() {
    this.filtersForm = this.fb.group({
      search: [""],
      status: ["all"],
      method: ["all"],
      startDate: [""],
      endDate: [""],
    })
  }

  // Computed values
  filteredPayments = computed(() => {
    let filtered = this.paymentsWithDetails()

    // Apply search filter
    const search = this.searchTerm().toLowerCase()
    if (search) {
      filtered = filtered.filter(
        (payment) =>
          payment.guestName?.toLowerCase().includes(search) ||
          payment.propertyName?.toLowerCase().includes(search) ||
          payment.concept.toLowerCase().includes(search) ||
          payment.description?.toLowerCase().includes(search),
      )
    }

    // Apply status filter
    const status = this.statusFilter()
    if (status !== "all") {
      filtered = filtered.filter((payment) => payment.status === status)
    }

    return filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  })

  paymentsWithDetails = computed(() => {
    const paymentsList = this.payments()
    const reservationsList = this.reservations()
    const propertiesList = this.properties()

    return paymentsList.map((payment) => {
      const reservation = reservationsList.find((r) => r.id === payment.reservationId)
      const property = propertiesList.find((p) => p.id === payment.propertyId)

      const enhanced: PaymentWithDetails = {
        ...payment,
        guestName: reservation?.guestInfo.name || payment.guestName || "N/A",
        propertyName: property?.title || payment.propertyName || "N/A",
        reservationDates: reservation
          ? `${new Date(reservation.startDate).toLocaleDateString()} - ${new Date(reservation.endDate).toLocaleDateString()}`
          : undefined,
      }

      return enhanced
    })
  })

  paymentStats = computed(() => {
    const paymentsList = this.payments()
    const total = paymentsList.length
    const paid = paymentsList.filter((p) => p.status === "pagado").length
    const pending = paymentsList.filter((p) => p.status === "pendiente").length
    const overdue = paymentsList.filter((p) => p.status === "vencido").length
    const completed = paid

    const totalAmount = paymentsList.reduce((sum, p) => sum + p.amount, 0)
    const paidAmount = paymentsList.reduce((sum, p) => sum + p.paidAmount, 0)
    const pendingAmount = totalAmount - paidAmount

    return {
      total,
      paid,
      pending,
      overdue,
      completed,
      totalAmount,
      paidAmount,
      pendingAmount,
    }
  })

  totalStats = computed(() => this.paymentStats())

  ngOnInit() {
    this.loadData()
  }

  private loadData() {
    this.loading.set(true)

    // Load payments
    this.paymentsService.getPayments().subscribe({
      next: (payments: Payment[]) => {
        this.payments.set(payments)
        this.loading.set(false)
      },
      error: (error: any) => {
        this.logger.error("Error loading payments:", error)
        this.loading.set(false)
      },
    })

    // Load reservations for details
    this.reservationService.getReservations().subscribe({
      next: (reservations: Reservation[]) => {
        this.reservations.set(reservations)
      },
      error: (error: any) => {
        this.logger.error("Error loading reservations:", error)
      },
    })

    // Load properties for details
    this.propertyService.getProperties().subscribe({
      next: (properties) => {
        this.properties.set(properties)
      },
      error: (error) => {
        this.logger.error("Error loading properties:", error)
      },
    })
  }

  // Actions
  exportPayments() {
    // Mock export functionality
    this.logger.info("Exporting payments...")
  }

  clearFilters() {
    this.filtersForm.reset({
      search: "",
      status: "all",
      method: "all",
      startDate: "",
      endDate: "",
    })
    this.searchTerm.set("")
    this.statusFilter.set("all")
  }

  viewPayment(payment: Payment) {
    this.router.navigate(["/payments", payment.id])
  }

  editPayment(payment: Payment) {
    this.router.navigate(["/payments", payment.id, "edit"])
  }

  markAsPaid(payment: Payment) {
    if (!payment.id) return

    this.paymentsService.markAsPaid(payment.id).subscribe({
      next: () => {
        this.logger.info("Payment marked as paid")
        this.loadData() // Reload data
      },
      error: (error) => {
        this.logger.error("Error marking payment as paid:", error)
      },
    })
  }

  deletePayment(payment: Payment) {
    if (!payment.id || !confirm("¿Estás seguro de que quieres eliminar este pago?")) return

    this.paymentsService.deletePayment(payment.id).subscribe({
      next: () => {
        this.logger.info("Payment deleted")
        this.loadData() // Reload data
      },
      error: (error) => {
        this.logger.error("Error deleting payment:", error)
      },
    })
  }

  // Utility methods
  getStatusColor(status: PaymentStatus): string {
    const colors = {
      pendiente: "warn",
      pagado: "primary",
      vencido: "accent",
      cancelado: "",
    }
    return colors[status] || ""
  }

  getStatusText(status: PaymentStatus): string {
    const texts = {
      pendiente: "Pendiente",
      pagado: "Pagado",
      vencido: "Vencido",
      cancelado: "Cancelado",
    }
    return texts[status] || status
  }

  getMethodIcon(method: PaymentMethod): string {
    const icons = {
      efectivo: "payments",
      transferencia: "account_balance",
      tarjeta: "credit_card",
      cheque: "payment",
    }
    return icons[method] || "payment"
  }

  isOverdue(payment: Payment): boolean {
    return payment.status === "vencido" || new Date(payment.dueDate) < new Date()
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
    }).format(amount)
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString("es-ES")
  }

  // Getters for template
  get statusOptions() {
    return this.paymentStatuses
  }
}
