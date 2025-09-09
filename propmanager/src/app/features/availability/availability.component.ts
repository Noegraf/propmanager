import { Component, type OnInit, computed, signal, inject } from "@angular/core"
import { CommonModule } from "@angular/common"
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms"
import { Router } from "@angular/router"
import { MatIconModule } from "@angular/material/icon"
import { MatButtonModule } from "@angular/material/button"
import { MatCardModule } from "@angular/material/card"
import { MatSelectModule } from "@angular/material/select"
import { MatDatepickerModule } from "@angular/material/datepicker"
import { MatInputModule } from "@angular/material/input"
import { MatFormFieldModule } from "@angular/material/form-field"
import { MatNativeDateModule } from "@angular/material/core"
import { MatTooltipModule } from "@angular/material/tooltip"
import { MatChipsModule } from "@angular/material/chips"

import { ReservationService } from "../../core/services/reservation.service"
import { PropertyService } from "../../core/services/property.service"
import { LoggerService } from "../../core/services/logger.service"

import type { Reservation } from "../../models/reservation.model"
import type { Property } from "../../models/property.model"

interface CalendarDay {
  date: Date
  isCurrentMonth: boolean
  isToday: boolean
  isWeekend: boolean
  reservations: Reservation[]
  availability: "available" | "occupied" | "checkout" | "checkin" | "maintenance"
}

interface SearchResult {
  property: Property
  isAvailable: boolean
  priceBreakdown: {
    basePrice: number
    cleaningFee: number
    serviceFee: number
    total: number
  }
  conflictDates?: string[]
  nextAvailable?: Date
}

interface DayEvents {
  checkIns: Reservation[]
  checkOuts: Reservation[]
  tasks: any[]
}

interface TodayStats {
  checkIns: number
  checkOuts: number
  tasks: number
  upcoming: number
}

@Component({
  selector: "app-availability",
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatIconModule,
    MatButtonModule,
    MatCardModule,
    MatSelectModule,
    MatDatepickerModule,
    MatInputModule,
    MatFormFieldModule,
    MatNativeDateModule,
    MatTooltipModule,
    MatChipsModule,
  ],
  templateUrl: "./availability.component.html",
  styleUrl: "./availability.component.scss",
})
export class AvailabilityComponent implements OnInit {
  private reservationService = inject(ReservationService)
  private propertyService = inject(PropertyService)
  private logger = inject(LoggerService)
  private fb = inject(FormBuilder)
  private router = inject(Router)

  // Signals
  private reservations = signal<Reservation[]>([])
  private properties = signal<Property[]>([])
  private currentDate = signal(new Date())
  selectedDate = signal<Date>(new Date())
  searchResults = signal<SearchResult[]>([])
  loadingSearch = signal(false)

  // Form
  searchForm = this.fb.group({
    startDate: [null, Validators.required],
    endDate: [null, Validators.required],
    guests: [2, [Validators.required, Validators.min(1)]],
    propertyType: [""],
    priceRange: [""],
  })

  // Calendar data
  weekdays = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"]

  // Computed values
  currentMonth = computed(() => {
    const date = this.currentDate()
    return date.toLocaleDateString("es-ES", { month: "long", year: "numeric" })
  })

  filteredReservations = computed(() => {
    return this.reservations()
  })

  calendarData = computed(() => {
    const date = this.currentDate()
    const year = date.getFullYear()
    const month = date.getMonth()

    const firstDay = new Date(year, month, 1)
    const startDate = new Date(firstDay)
    startDate.setDate(startDate.getDate() - firstDay.getDay())

    const days: CalendarDay[] = []
    const current = new Date(startDate)

    for (let i = 0; i < 42; i++) {
      const dayReservations = this.filteredReservations().filter((r) => {
        const checkIn = new Date(r.startDate)
        const checkOut = new Date(r.endDate)
        return current >= checkIn && current < checkOut
      })

      // Determine availability status
      let availability: CalendarDay["availability"] = "available"
      const hasCheckIn = this.filteredReservations().some((r) => this.isSameDay(new Date(r.startDate), current))
      const hasCheckOut = this.filteredReservations().some((r) => this.isSameDay(new Date(r.endDate), current))

      if (dayReservations.length > 0) {
        availability = "occupied"
      }
      if (hasCheckIn) {
        availability = "checkin"
      }
      if (hasCheckOut) {
        availability = "checkout"
      }

      days.push({
        date: new Date(current),
        isCurrentMonth: current.getMonth() === month,
        isToday: this.isSameDay(current, new Date()),
        isWeekend: current.getDay() === 0 || current.getDay() === 6,
        reservations: dayReservations,
        availability,
      })

      current.setDate(current.getDate() + 1)
    }

    return days
  })

  selectedDateEvents = computed(() => this.getEventsForDate(this.selectedDate()))

  todayStats = computed(() => this.calculateTodayStats())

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
        this.logger.error("Error loading reservations:", error)
      },
    })

    // Load properties
    this.propertyService.getProperties().subscribe({
      next: (properties) => {
        this.properties.set(properties)
      },
      error: (error) => {
        this.logger.error("Error loading properties:", error)
      },
    })
  }

  // Search functionality
  onSearch(): void {
    if (!this.searchForm.valid) return

    this.loadingSearch.set(true)
    const formValue = this.searchForm.value

    // Mock search results for now
    const results: SearchResult[] = this.properties().map((property) => ({
      property,
      isAvailable: Math.random() > 0.3,
      priceBreakdown: {
        basePrice: property.pricing.basePrice * 3,
        cleaningFee: property.pricing.cleaningFee || 0,
        serviceFee: Math.round(property.pricing.basePrice * 0.12),
        total:
          property.pricing.basePrice * 3 +
          (property.pricing.cleaningFee || 0) +
          Math.round(property.pricing.basePrice * 0.12),
      },
    }))

    this.searchResults.set(results)
    this.loadingSearch.set(false)
  }

  clearSearch(): void {
    this.searchForm.reset({
      guests: 2,
      propertyType: "",
      priceRange: "",
    })
    this.searchResults.set([])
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

  onDateSelect(day: CalendarDay): void {
    this.selectedDate.set(day.date)
  }

  getDayClass(day: CalendarDay): string {
    const classes = ["calendar-day", `availability-${day.availability}`]

    if (!day.isCurrentMonth) classes.push("other-month")
    if (day.isToday) classes.push("today")
    if (day.isWeekend) classes.push("weekend")

    return classes.join(" ")
  }

  hasCheckIn(day: CalendarDay): boolean {
    return day.reservations.some((r) => this.isSameDay(new Date(r.startDate), day.date))
  }

  hasCheckOut(day: CalendarDay): boolean {
    return day.reservations.some((r) => this.isSameDay(new Date(r.endDate), day.date))
  }

  getEventsForDate(date: Date): DayEvents {
    const res = this.reservations()
    return {
      checkIns: res.filter((r) => this.isSameDay(new Date(r.startDate), date)),
      checkOuts: res.filter((r) => this.isSameDay(new Date(r.endDate), date)),
      tasks: [],
    }
  }

  calculateTodayStats(): TodayStats {
    const today = new Date()
    const eventsToday = this.getEventsForDate(today)
    let upcoming = 0
    for (let i = 1; i <= 7; i++) {
      const d = new Date(today)
      d.setDate(today.getDate() + i)
      const ev = this.getEventsForDate(d)
      upcoming += ev.checkIns.length + ev.checkOuts.length
    }
    return {
      checkIns: eventsToday.checkIns.length,
      checkOuts: eventsToday.checkOuts.length,
      tasks: eventsToday.tasks.length,
      upcoming,
    }
  }

  // Navigation methods
  createReservation(propertyId: string): void {
    const formValue = this.searchForm.value
    const queryParams: any = { propertyId }

    if (formValue.startDate) queryParams.startDate = formValue.startDate
    if (formValue.endDate) queryParams.endDate = formValue.endDate
    if (formValue.guests) queryParams.guests = formValue.guests

    this.router.navigate(["/reservas/nueva"], { queryParams })
  }

  viewPropertyDetails(propertyId: string): void {
    this.router.navigate(["/propiedades", propertyId])
  }

  // Utility methods
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: "ARS",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  formatDate(date: Date | null): string {
    if (!date) return ""
    return date.toLocaleDateString("es-ES", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  private isSameDay(date1: Date, date2: Date): boolean {
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    )
  }

  // Getters for template
  get propertiesList() {
    return this.properties()
  }
}
