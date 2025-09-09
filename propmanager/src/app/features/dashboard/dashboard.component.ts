import { Component, type OnInit, computed, signal, inject } from "@angular/core"
import { CommonModule } from "@angular/common"
import { Router } from "@angular/router"
import { MatIconModule } from "@angular/material/icon"
import { MatButtonModule } from "@angular/material/button"
import { MatCardModule } from "@angular/material/card"
import { MatTooltipModule } from "@angular/material/tooltip"

import { ReservationService } from "../../core/services/reservation.service"
import { TaskService } from "../../core/services/task.service"
import { PaymentsService } from "../../core/services/payments.service"
import { PropertyService } from "../../core/services/property.service"

import type { Reservation } from "../../models/reservation.model"
import type { Task } from "../../models/task.model"
import type { Property } from "../../models/property.model"

interface CalendarDay {
  date: Date
  isCurrentMonth: boolean
  isToday: boolean
  isSelected: boolean
  reservations: Reservation[]
  tasks: Task[]
}

interface DashboardStats {
  checkIns: number
  checkOuts: number
  tasks: number
  upcoming: number
}

interface RevenueStats {
  monthlyRevenue: number
  occupancyRate: number
}

interface DateEvents {
  checkIns: Reservation[]
  checkOuts: Reservation[]
  tasks: Task[]
}

@Component({
  selector: "app-dashboard",
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule, MatCardModule, MatTooltipModule],
  templateUrl: "./dashboard.component.html",
  styleUrl: "./dashboard.component.scss",
})
export class DashboardComponent implements OnInit {
  private router = inject(Router)
  private reservationService = inject(ReservationService)
  private taskService = inject(TaskService)
  private paymentsService = inject(PaymentsService)
  private propertyService = inject(PropertyService)

  // Signals
  private reservations = signal<Reservation[]>([])
  private tasks = signal<Task[]>([])
  private properties = signal<Property[]>([])
  private currentDate = signal(new Date())
  selectedDate = signal(new Date())

  // Calendar data
  weekdays = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"]

  // Computed values
  todayStats = computed(() => {
    const today = new Date()
    const reservationsList = this.reservations()
    const tasksList = this.tasks()

    const checkIns = reservationsList.filter((r) => this.isSameDay(new Date(r.startDate), today)).length

    const checkOuts = reservationsList.filter((r) => this.isSameDay(new Date(r.endDate), today)).length

    const tasks = tasksList.filter(
      (t) => this.isSameDay(new Date(t.dueDate), today) && t.status !== "completada",
    ).length

    const upcoming = this.getUpcomingEventsCount()

    return { checkIns, checkOuts, tasks, upcoming }
  })

  stats = computed(() => {
    const reservationsList = this.reservations()
    const currentMonth = new Date().getMonth()
    const currentYear = new Date().getFullYear()

    const monthlyReservations = reservationsList.filter((r) => {
      const checkIn = new Date(r.startDate)
      return checkIn.getMonth() === currentMonth && checkIn.getFullYear() === currentYear
    })

    const monthlyRevenue = monthlyReservations.reduce((sum, r) => sum + (r.pricing?.totalAmount || 0), 0)

    // Simple occupancy calculation
    const totalDaysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate()
    const propertiesCount = this.properties().length
    const totalPossibleNights = totalDaysInMonth * propertiesCount
    const bookedNights = monthlyReservations.reduce((sum, r) => {
      const checkIn = new Date(r.startDate)
      const checkOut = new Date(r.endDate)
      const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24))
      return sum + nights
    }, 0)

    const occupancyRate = totalPossibleNights > 0 ? Math.round((bookedNights / totalPossibleNights) * 100) : 0

    return { monthlyRevenue, occupancyRate }
  })

  currentMonth = computed(() => {
    const date = this.currentDate()
    return date.toLocaleDateString("es-ES", { month: "long", year: "numeric" })
  })

  calendarData = computed(() => {
    const date = this.currentDate()
    const year = date.getFullYear()
    const month = date.getMonth()

    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const startDate = new Date(firstDay)
    startDate.setDate(startDate.getDate() - firstDay.getDay())

    const days: CalendarDay[] = []
    const current = new Date(startDate)

    for (let i = 0; i < 42; i++) {
      const dayReservations = this.reservations().filter(
        (r) => this.isSameDay(new Date(r.startDate), current) || this.isSameDay(new Date(r.endDate), current),
      )

      const dayTasks = this.tasks().filter((t) => this.isSameDay(new Date(t.dueDate), current))

      days.push({
        date: new Date(current),
        isCurrentMonth: current.getMonth() === month,
        isToday: this.isSameDay(current, new Date()),
        isSelected: this.isSameDay(current, this.selectedDate()),
        reservations: dayReservations,
        tasks: dayTasks,
      })

      current.setDate(current.getDate() + 1)
    }

    return days
  })

  selectedDateEvents = computed(() => {
    const selected = this.selectedDate()
    const reservationsList = this.reservations()

    const checkIns = reservationsList.filter((r) => this.isSameDay(new Date(r.startDate), selected))

    const checkOuts = reservationsList.filter((r) => this.isSameDay(new Date(r.endDate), selected))

    const tasks = this.tasks().filter((t) => this.isSameDay(new Date(t.dueDate), selected))

    return { checkIns, checkOuts, tasks }
  })

  urgentTasks = computed(() => {
    const now = new Date()
    const tomorrow = new Date(now)
    tomorrow.setDate(tomorrow.getDate() + 1)

    return this.tasks()
      .filter((t) => t.status !== "completada" && new Date(t.dueDate) <= tomorrow)
      .slice(0, 5)
  })

  ngOnInit() {
    this.loadData()
  }

  private loadData() {
    // Load reservations
    this.reservationService.getReservations().subscribe({
      next: (reservations) => {
        this.reservations.set(reservations)
      },
      error: (error) => {
        console.error("Error loading reservations:", error)
      },
    })

    // Load tasks
    this.taskService.getTasks().subscribe({
      next: (tasks) => {
        this.tasks.set(tasks)
      },
      error: (error) => {
        console.error("Error loading tasks:", error)
      },
    })

    // Load properties
    this.propertyService.getProperties().subscribe({
      next: (properties) => {
        this.properties.set(properties)
      },
      error: (error) => {
        console.error("Error loading properties:", error)
      },
    })
  }

  // Calendar navigation
  previousMonth() {
    const current = this.currentDate()
    const previous = new Date(current.getFullYear(), current.getMonth() - 1, 1)
    this.currentDate.set(previous)
  }

  nextMonth() {
    const current = this.currentDate()
    const next = new Date(current.getFullYear(), current.getMonth() + 1, 1)
    this.currentDate.set(next)
  }

  onDateSelect(day: CalendarDay) {
    this.selectedDate.set(day.date)
  }

  getDayClass(day: CalendarDay): string {
    const classes = ["calendar-day"]

    if (!day.isCurrentMonth) classes.push("other-month")
    if (day.isToday) classes.push("today")
    if (day.isSelected) classes.push("selected")
    if (day.reservations.length > 0) classes.push("has-events")

    return classes.join(" ")
  }

  hasCheckIn(day: CalendarDay): boolean {
    return day.reservations.some((r) => this.isSameDay(new Date(r.startDate), day.date))
  }

  hasCheckOut(day: CalendarDay): boolean {
    return day.reservations.some((r) => this.isSameDay(new Date(r.endDate), day.date))
  }

  // Navigation methods - FIXED ROUTES
  navigateToNewReservation() {
    this.router.navigate(["/reservas/nueva"])
  }

  navigateToAvailability() {
    this.router.navigate(["/disponibilidad"])
  }

  navigateToProperties() {
    this.router.navigate(["/propiedades"])
  }

  navigateToReservations() {
    this.router.navigate(["/reservas"])
  }

  navigateToTasks() {
    this.router.navigate(["/tareas"])
  }

  navigateToReports() {
    this.router.navigate(["/dashboard/reports"])
  }

  navigateToPayments() {
    this.router.navigate(["/pagos"])
  }

  navigateToContracts() {
    this.router.navigate(["/contratos"])
  }

  navigateToConfiguration() {
    this.router.navigate(["/configuracion"])
  }

  viewPropertyDetails(propertyId: string) {
    this.router.navigate(["/propiedades", propertyId])
  }

  viewTask(taskId: string | undefined) {
    if (taskId) {
      this.router.navigate(["/tareas", taskId])
    }
  }

  // Utility methods
  formatDate(date: Date): string {
    return date.toLocaleDateString("es-ES", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
    }).format(amount)
  }

  private isSameDay(date1: Date, date2: Date): boolean {
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    )
  }

  private getUpcomingEventsCount(): number {
    const today = new Date()
    const nextWeek = new Date(today)
    nextWeek.setDate(today.getDate() + 7)

    const upcomingReservations = this.reservations().filter((r) => {
      const checkIn = new Date(r.startDate)
      const checkOut = new Date(r.endDate)
      return (checkIn >= today && checkIn <= nextWeek) || (checkOut >= today && checkOut <= nextWeek)
    }).length

    const upcomingTasks = this.tasks().filter((t) => {
      const dueDate = new Date(t.dueDate)
      return dueDate >= today && dueDate <= nextWeek && t.status !== "completada"
    }).length

    return upcomingReservations + upcomingTasks
  }
}
