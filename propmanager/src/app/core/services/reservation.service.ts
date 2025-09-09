import { Injectable, inject } from "@angular/core"
import { type Observable, map, catchError, throwError, of } from "rxjs"
import { FirestoreService } from "./firestore.service"
import { AuthService } from "./auth.service"
import { LoggerService } from "./logger.service"
import type { Reservation, CreateReservationRequest, UpdateReservationRequest } from "../../models/reservation.model"

@Injectable({
  providedIn: "root",
})
export class ReservationService {
  private firestoreService = inject(FirestoreService)
  private authService = inject(AuthService)
  private logger = inject(LoggerService)

  private readonly COLLECTION_NAME = "reservations"

  constructor() {}

  // CREATE - Crear nueva reserva
  createReservation(reservationData: CreateReservationRequest): Observable<string> {
    const currentUser = this.authService.getCurrentUser()
    if (!currentUser) {
      return throwError(() => new Error("Usuario no autenticado"))
    }

    const newReservation: Omit<Reservation, "id"> = {
      ...reservationData,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    return this.firestoreService.create(this.COLLECTION_NAME, newReservation).pipe(
      catchError((error) => {
        this.logger.error("Error creating reservation:", error)
        return throwError(() => error)
      }),
    )
  }

  // READ - Obtener todas las reservas
  getReservations(): Observable<Reservation[]> {
    return this.firestoreService.getAll<Reservation>(this.COLLECTION_NAME).pipe(
      catchError((error) => {
        this.logger.error("Error getting all reservations:", error)
        return of([])
      }),
    )
  }

  // READ - Obtener reservas con detalles
  getReservationsWithDetails(): Observable<Reservation[]> {
    return this.getReservations().pipe(
      map((reservations) => {
        return reservations.map((reservation) => ({
          ...reservation,
          // Add computed fields if needed
          nights: this.calculateNights(reservation.startDate, reservation.endDate),
          isActive: this.isReservationActive(reservation),
        }))
      }),
    )
  }

  // READ - Obtener reserva por ID
  getReservationById(id: string): Observable<Reservation | null> {
    return this.firestoreService.getById<Reservation>(this.COLLECTION_NAME, id).pipe(
      catchError((error) => {
        this.logger.error("Error getting reservation:", error)
        return of(null)
      }),
    )
  }

  // UPDATE - Actualizar reserva
  updateReservation(id: string, updates: UpdateReservationRequest): Observable<void> {
    const updateData = {
      ...updates,
      updatedAt: new Date(),
    }

    return this.firestoreService.update(this.COLLECTION_NAME, id, updateData).pipe(
      catchError((error) => {
        this.logger.error("Error updating reservation:", error)
        return throwError(() => error)
      }),
    )
  }

  // UPDATE - Actualizar estado de reserva
  updateReservationStatus(id: string, status: Reservation["status"]): Observable<void> {
    return this.firestoreService
      .update(this.COLLECTION_NAME, id, {
        status,
        updatedAt: new Date(),
      })
      .pipe(
        catchError((error) => {
          this.logger.error("Error updating reservation status:", error)
          return throwError(() => error)
        }),
      )
  }

  // UPDATE - Actualizar estado de pago
  updatePaymentStatus(id: string, paymentStatus: Reservation["paymentStatus"]): Observable<void> {
    return this.firestoreService
      .update(this.COLLECTION_NAME, id, {
        paymentStatus,
        updatedAt: new Date(),
      })
      .pipe(
        catchError((error) => {
          this.logger.error("Error updating payment status:", error)
          return throwError(() => error)
        }),
      )
  }

  // Confirm reservation
  confirmReservation(id: string): Observable<void> {
    return this.updateReservation(id, {
      status: "confirmada",
      confirmedAt: new Date(),
    })
  }

  // DELETE/CANCEL - Cancelar reserva
  cancelReservation(id: string, reason?: string): Observable<void> {
    return this.updateReservation(id, {
      status: "cancelada",
      cancelledAt: new Date(),
      cancellationReason: reason,
    })
  }

  // DELETE - Eliminar reserva
  deleteReservation(id: string): Observable<void> {
    return this.firestoreService.delete(this.COLLECTION_NAME, id).pipe(
      catchError((error) => {
        this.logger.error("Error deleting reservation:", error)
        return throwError(() => error)
      }),
    )
  }

  // READ - Obtener reservas por propiedad
  getReservationsByProperty(propertyId: string): Observable<Reservation[]> {
    return this.firestoreService.getAll<Reservation>(this.COLLECTION_NAME).pipe(
      map((reservations) => reservations.filter((reservation) => reservation.propertyId === propertyId)),
      catchError((error) => {
        this.logger.error("Error getting reservations by property:", error)
        return of([])
      }),
    )
  }

  // READ - Obtener reservas por rango de fechas
  getReservationsByDateRange(startDate: Date, endDate: Date): Observable<Reservation[]> {
    return this.firestoreService.getAll<Reservation>(this.COLLECTION_NAME).pipe(
      map((reservations) =>
        reservations.filter((reservation) => {
          const checkIn = new Date(reservation.startDate)
          const checkOut = new Date(reservation.endDate)
          return (
            (checkIn >= startDate && checkIn <= endDate) ||
            (checkOut >= startDate && checkOut <= endDate) ||
            (checkIn <= startDate && checkOut >= endDate)
          )
        }),
      ),
      catchError((error) => {
        this.logger.error("Error getting reservations by date range:", error)
        return of([])
      }),
    )
  }

  // READ - Obtener todas las reservas (alias for compatibility)
  getAllReservations(): Observable<Reservation[]> {
    return this.firestoreService.getAll<Reservation>(this.COLLECTION_NAME).pipe(
      catchError((error) => {
        this.logger.error("Error getting all reservations:", error)
        return of([])
      }),
    )
  }

  // Verificar disponibilidad
  checkAvailability(
    propertyId: string,
    startDate: Date,
    endDate: Date,
    excludeReservationId?: string,
  ): Observable<boolean> {
    return this.getReservations().pipe(
      map((reservations) => {
        const conflictingReservations = reservations.filter((reservation) => {
          if (excludeReservationId && reservation.id === excludeReservationId) {
            return false
          }

          if (reservation.propertyId !== propertyId) {
            return false
          }

          if (!["confirmada", "en_curso"].includes(reservation.status)) {
            return false
          }

          const resStartDate = this.convertToDate(reservation.startDate)
          const resEndDate = this.convertToDate(reservation.endDate)

          return (
            (startDate >= resStartDate && startDate < resEndDate) ||
            (endDate > resStartDate && endDate <= resEndDate) ||
            (startDate <= resStartDate && endDate >= resEndDate)
          )
        })

        return conflictingReservations.length === 0
      }),
      catchError((error) => {
        this.logger.error("Error checking availability:", error)
        return throwError(() => error)
      }),
    )
  }

  // READ - Obtener estadísticas de reservas
  getReservationStats(): Observable<{
    total: number
    confirmed: number
    pending: number
    cancelled: number
    completed: number
    totalRevenue: number
  }> {
    return this.getReservations().pipe(
      map((reservations) => {
        const total = reservations.length
        const confirmed = reservations.filter((r) => r.status === "confirmada").length
        const pending = reservations.filter((r) => r.status === "pendiente").length
        const cancelled = reservations.filter((r) => r.status === "cancelada").length
        const completed = reservations.filter((r) => r.status === "completada").length

        const totalRevenue = reservations
          .filter((r) => r.status !== "cancelada" && r.pricing)
          .reduce((sum, r) => sum + (r.pricing?.totalAmount || 0), 0)

        return {
          total,
          confirmed,
          pending,
          cancelled,
          completed,
          totalRevenue,
        }
      }),
      catchError((error) => {
        this.logger.error("Error getting reservation stats:", error)
        return of({
          total: 0,
          confirmed: 0,
          pending: 0,
          cancelled: 0,
          completed: 0,
          totalRevenue: 0,
        })
      }),
    )
  }

  // Utility method to clean data and remove undefined values
  private cleanReservationData(data: any): any {
    const cleaned: any = {}

    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined) {
        if (typeof value === "object" && value !== null && !(value instanceof Date)) {
          const cleanedNested = this.cleanReservationData(value)
          if (Object.keys(cleanedNested).length > 0) {
            cleaned[key] = cleanedNested
          }
        } else {
          cleaned[key] = value
        }
      }
    }

    return cleaned
  }

  // Utilidad para convertir timestamps de Firestore a Date
  private convertToDate(timestamp: any): Date {
    if (!timestamp) return new Date()
    if (timestamp instanceof Date) return timestamp
    if (timestamp.toDate) return timestamp.toDate()
    if (typeof timestamp === "string") return new Date(timestamp)
    return new Date()
  }

  // Utility methods
  private calculateNights(checkInDate: Date, checkOutDate: Date): number {
    const checkIn = new Date(checkInDate)
    const checkOut = new Date(checkOutDate)
    const timeDiff = checkOut.getTime() - checkIn.getTime()
    return Math.ceil(timeDiff / (1000 * 3600 * 24))
  }

  private isReservationActive(reservation: Reservation): boolean {
    const now = new Date()
    const checkIn = new Date(reservation.startDate)
    const checkOut = new Date(reservation.endDate)
    return now >= checkIn && now <= checkOut && reservation.status === "confirmada"
  }
}
