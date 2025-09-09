import { Component, type OnInit, computed, signal, inject } from "@angular/core"
import { CommonModule } from "@angular/common"
import { Router, RouterOutlet, RouterModule, NavigationEnd } from "@angular/router"
import { filter } from "rxjs/operators"

import { MatSidenavModule } from "@angular/material/sidenav"
import { MatToolbarModule } from "@angular/material/toolbar"
import { MatIconModule } from "@angular/material/icon"
import { MatButtonModule } from "@angular/material/button"
import { MatListModule } from "@angular/material/list"
import { MatMenuModule } from "@angular/material/menu"
import { MatBadgeModule } from "@angular/material/badge"
import { MatTooltipModule } from "@angular/material/tooltip"

import { AuthService } from "../../../core/services/auth.service"
import { ReservationService } from "../../../core/services/reservation.service"
import { PaymentsService } from "../../../core/services/payments.service"
import { TaskService } from "../../../core/services/task.service"
import { LoggerService } from "../../../core/services/logger.service"

import type { User } from "../../../models/user.model"
import type { Reservation } from "../../../models/reservation.model"
import type { Payment } from "../../../models/payment.model"
import type { Task } from "../../../models/task.model"

interface NavigationItem {
  label: string
  icon: string
  route: string
  badge?: number
  disabled?: boolean
}

@Component({
  selector: "app-main-layout",
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterModule,
    MatSidenavModule,
    MatToolbarModule,
    MatIconModule,
    MatButtonModule,
    MatListModule,
    MatMenuModule,
    MatBadgeModule,
    MatTooltipModule,
  ],
  templateUrl: "./main-layout.component.html",
  styleUrl: "./main-layout.component.scss",
})
export class MainLayoutComponent implements OnInit {
  public router = inject(Router)
  private authService = inject(AuthService)
  private reservationService = inject(ReservationService)
  private paymentsService = inject(PaymentsService)
  private taskService = inject(TaskService)
  private logger = inject(LoggerService)

  // Signals
  private reservations = signal<Reservation[]>([])
  private payments = signal<Payment[]>([])
  private tasks = signal<Task[]>([])
  currentUser = signal<User | null>(null)
  currentRoute = signal("")
  sidenavOpened = signal(false)
  showDebugPanel = signal(false)
  isMobile = signal(false)

  // Computed values
  pendingReservations = computed(() => {
    return this.reservations().filter((r) => r.status === "pendiente").length
  })

  pendingPayments = computed(() => {
    return this.payments().filter((p) => p.status === "pendiente").length
  })

  pendingTasks = computed(() => {
    return this.tasks().filter((t) => t.status === "pendiente").length
  })

  menuItems = computed((): NavigationItem[] => [
    {
      label: "Dashboard",
      icon: "dashboard",
      route: "/dashboard",
    },
    {
      label: "Propiedades",
      icon: "home",
      route: "/propiedades",
    },
    {
      label: "Reservas",
      icon: "event",
      route: "/reservas",
      badge: this.pendingReservations(),
    },
    {
      label: "Pagos",
      icon: "payment",
      route: "/pagos",
      badge: this.pendingPayments(),
    },
    {
      label: "Tareas",
      icon: "task",
      route: "/tareas",
      badge: this.pendingTasks(),
    },
    {
      label: "Contratos",
      icon: "description",
      route: "/contratos",
    },
    {
      label: "Disponibilidad",
      icon: "calendar_view_month",
      route: "/disponibilidad",
    },
    {
      label: "Configuración",
      icon: "settings",
      route: "/configuracion",
    },
   /* {
      label: "Administración",
      icon: "admin_panel_settings",
      route: "/admin",
    },*/
  ])

  userDisplayName = computed(() => {
    const user = this.currentUser()
    if (!user) return "Usuario"
    return `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email || "Usuario"
  })

  ngOnInit() {
    this.loadUserData()
    this.loadNotificationData()
    this.trackCurrentRoute()
    this.checkScreenSize()
    this.setupResizeListener()
  }

  private checkScreenSize() {
    const isMobile = window.innerWidth <= 768
    this.isMobile.set(isMobile)
    this.sidenavOpened.set(!isMobile)
  }

  private setupResizeListener() {
    window.addEventListener("resize", () => {
      this.checkScreenSize()
    })
  }

  private loadUserData() {
    const currentUser = this.authService.getCurrentUser()
    if (currentUser) {
      this.currentUser.set(currentUser)
    }
  }

  private loadNotificationData() {
    // Load reservations for badge count
    this.reservationService.getReservations().subscribe({
      next: (reservations: Reservation[]) => {
        this.reservations.set(reservations)
      },
      error: (error: Error) => {
        this.logger.error("Error loading reservations:", error)
      },
    })

    // Load payments for badge count
    this.paymentsService.getPayments().subscribe({
      next: (payments: Payment[]) => {
        this.payments.set(payments)
      },
      error: (error: Error) => {
        this.logger.error("Error loading payments:", error)
      },
    })

    // Load tasks for badge count
    this.taskService.getTasks().subscribe({
      next: (tasks: Task[]) => {
        this.tasks.set(tasks)
      },
      error: (error: Error) => {
        this.logger.error("Error loading tasks:", error)
      },
    })
  }

  private trackCurrentRoute() {
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        this.currentRoute.set(event.urlAfterRedirects)
      })
  }

  // TrackBy function for ngFor
  trackByRoute(index: number, item: NavigationItem): string {
    return item.route
  }

  // Navigation methods
  navigateToItem(item: NavigationItem) {
    if (!item.disabled) {
      this.router.navigate([item.route])
      // Close sidenav on mobile after navigation
      if (this.isMobile()) {
        this.sidenavOpened.set(false)
      }
    }
  }

  toggleSidenav() {
    this.sidenavOpened.set(!this.sidenavOpened())
  }

  closeSidenav() {
    if (this.isMobile()) {
      this.sidenavOpened.set(false)
    }
  }

  toggleDebugPanel(): void {
    this.showDebugPanel.update((value) => !value)
  }

  navigateToProfile(): void {
    this.router.navigate(["/configuracion"])
  }

  navigateToSettings(): void {
    this.router.navigate(["/configuracion"])
  }

  logout() {
    this.authService.logout().subscribe({
      next: () => {
        this.router.navigate(["/login"])
      },
      error: (error: Error) => {
        this.logger.error("Error during logout:", error)
      },
    })
  }

  // Utility methods
  isRouteActive(route: string): boolean {
    return this.currentRoute().startsWith(route)
  }

  getUserDisplayName(): string {
    const user = this.currentUser()
    return user ? `${user.firstName} ${user.lastName}`.trim() || user.email || "Usuario" : "Usuario"
  }

  getUserInitials(): string {
    const user = this.currentUser()
    if (!user) return "U"
    return (
      `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`.toUpperCase() || user.email?.[0]?.toUpperCase() || "U"
    )
  }
}
