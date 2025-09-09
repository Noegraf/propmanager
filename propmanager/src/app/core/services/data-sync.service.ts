import { Injectable, inject } from "@angular/core"
import { type Observable, combineLatest, map, catchError, of } from "rxjs"

import { ReservationService } from "./reservation.service"
import { PaymentsService } from "./payments.service"
import { TaskService } from "./task.service"
import { PropertyService } from "./property.service"
import { LoggerService } from "./logger.service"

import type { Reservation } from "../../models/reservation.model"
import type { Payment } from "../../models/payment.model"
import type { Task } from "../../models/task.model"
import type { Property } from "../../models/property.model"

export interface DashboardData {
  reservations: Reservation[]
  payments: Payment[]
  tasks: Task[]
  properties: Property[]
}

@Injectable({
  providedIn: "root",
})
export class DataSyncService {
  private reservationService = inject(ReservationService)
  private paymentsService = inject(PaymentsService)
  private taskService = inject(TaskService)
  private propertyService = inject(PropertyService)
  private logger = inject(LoggerService)
  private isAutoSyncEnabled = false

  constructor() {}

  // Get all dashboard data in a single call
  getDashboardData(): Observable<DashboardData> {
    return combineLatest([
      this.reservationService.getReservations(),
      this.paymentsService.getPayments(),
      this.taskService.getTasks(),
      this.propertyService.getProperties(),
    ]).pipe(
      map(([reservations, payments, tasks, properties]) => ({
        reservations,
        payments,
        tasks,
        properties,
      })),
      catchError((error) => {
        this.logger.error("Error loading dashboard data:", error)
        return of({
          reservations: [],
          payments: [],
          tasks: [],
          properties: [],
        })
      }),
    )
  }

  // Sync data between services
  syncData(): Observable<void> {
    this.logger.info("Syncing data...")
    // Mock sync implementation
    return of(void 0)
  }

  // Sync data between services
  private syncReservations(): Observable<Reservation[]> {
    return this.reservationService.getReservations().pipe(
      map((reservations) => {
        // Enriquecer reservas con información adicional
        return reservations.map((reservation) => ({
          ...reservation,
          // Agregar campos calculados si es necesario
        }))
      }),
      catchError((error) => {
        this.logger.error("Error syncing reservations:", error)
        return of([])
      }),
    )
  }

  // Sync data between services
  private syncPayments(): Observable<Payment[]> {
    return this.paymentsService.getPayments().pipe(
      map((payments) => {
        // Enriquecer pagos con información adicional
        return payments.map((payment) => ({
          ...payment,
          // Agregar campos calculados si es necesario
        }))
      }),
      catchError((error) => {
        this.logger.error("Error syncing payments:", error)
        return of([])
      }),
    )
  }

  // Sync data between services
  private syncProperties(): Observable<Property[]> {
    return this.propertyService.getProperties().pipe(
      map((properties) => {
        // Enriquecer propiedades con información adicional
        return properties.map((property) => ({
          ...property,
          // Agregar campos calculados si es necesario
        }))
      }),
      catchError((error) => {
        this.logger.error("Error syncing properties:", error)
        return of([])
      }),
    )
  }

  // Sync data between services
  private syncTasks(): Observable<Task[]> {
    return this.taskService.getTasks().pipe(
      map((tasks) => {
        // Enriquecer tareas con información adicional
        return tasks.map((task) => ({
          ...task,
          // Agregar campos calculados si es necesario
        }))
      }),
      catchError((error) => {
        this.logger.error("Error syncing tasks:", error)
        return of([])
      }),
    )
  }

  // Método para sincronizar datos específicos
  syncSpecificData(type: "reservations" | "payments" | "properties" | "tasks"): Observable<any> {
    switch (type) {
      case "reservations":
        return this.syncReservations()
      case "payments":
        return this.syncPayments()
      case "properties":
        return this.syncProperties()
      case "tasks":
        return this.syncTasks()
      default:
        return of([])
    }
  }

  // Método para obtener el estado de sincronización
  getSyncStatus(): Observable<{
    lastSync: Date
    isOnline: boolean
    pendingChanges: number
  }> {
    return of({
      lastSync: new Date(),
      isOnline: navigator.onLine,
      pendingChanges: 0,
    })
  }

  enableAutoSync(): void {
    this.isAutoSyncEnabled = true
    this.logger.info("Auto sync enabled")
  }

  disableAutoSync(): void {
    this.isAutoSyncEnabled = false
    this.logger.info("Auto sync disabled")
  }

  getAutoSyncStatus(): boolean {
    return this.isAutoSyncEnabled
  }
}
