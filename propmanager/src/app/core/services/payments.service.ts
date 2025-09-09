import { Injectable, inject } from "@angular/core"
import { type Observable, map, catchError, throwError, of } from "rxjs"
import { FirestoreService } from "./firestore.service"
import { AuthService } from "./auth.service"
import { LoggerService } from "./logger.service"
import type { Payment, PaymentStats, UpdatePaymentRequest } from "../../models/payment.model"

@Injectable({
  providedIn: "root",
})
export class PaymentsService {
  private firestoreService = inject(FirestoreService)
  private authService = inject(AuthService)
  private logger = inject(LoggerService)

  private readonly COLLECTION_NAME = "payments"

  constructor() {}

  // Create a new payment
  createPayment(paymentData: Payment): Observable<string> {
    const currentUser = this.authService.getCurrentUser()
    if (!currentUser) {
      return throwError(() => new Error("Usuario no autenticado"))
    }

    const newPayment: Omit<Payment, "id"> = {
      ...paymentData,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    return this.firestoreService.create(this.COLLECTION_NAME, newPayment).pipe(
      catchError((error) => {
        this.logger.error("Error creating payment:", error)
        return throwError(() => error)
      }),
    )
  }

  // Get all payments
  getPayments(): Observable<Payment[]> {
    return this.firestoreService.getAll<Payment>(this.COLLECTION_NAME).pipe(
      catchError((error) => {
        this.logger.error("Error getting all payments:", error)
        return of([])
      }),
    )
  }

  // Get payment by ID
  getPaymentById(id: string): Observable<Payment | null> {
    return this.firestoreService.getById<Payment>(this.COLLECTION_NAME, id).pipe(
      catchError((error) => {
        this.logger.error("Error getting payment:", error)
        return of(null)
      }),
    )
  }

  // Get payments by reservation
  getPaymentsByReservation(reservationId: string): Observable<Payment[]> {
    return this.firestoreService.getAll<Payment>(this.COLLECTION_NAME).pipe(
      map((payments) => payments.filter((payment) => payment.reservationId === reservationId)),
      catchError((error) => {
        this.logger.error("Error getting payments by reservation:", error)
        return of([])
      }),
    )
  }

  // Update payment
  updatePayment(id: string, updates: UpdatePaymentRequest): Observable<void> {
    const updateData = {
      ...updates,
      updatedAt: new Date(),
    }

    return this.firestoreService.update(this.COLLECTION_NAME, id, updateData).pipe(
      catchError((error) => {
        this.logger.error("Error updating payment:", error)
        return throwError(() => error)
      }),
    )
  }

  // Mark payment as paid
  markAsPaid(id: string): Observable<void> {
    return this.updatePayment(id, {
      status: "pagado",
      paidDate: new Date(),
    })
  }

  // Delete payment
  deletePayment(id: string): Observable<void> {
    return this.firestoreService.delete(this.COLLECTION_NAME, id).pipe(
      catchError((error) => {
        this.logger.error("Error deleting payment:", error)
        return throwError(() => error)
      }),
    )
  }

  // Get payment statistics
  getPaymentStats(): Observable<PaymentStats> {
    return this.firestoreService.getAll<Payment>(this.COLLECTION_NAME).pipe(
      map((payments) => {
        const total = payments.length
        const paid = payments.filter((p) => p.status === "pagado").length
        const pending = payments.filter((p) => p.status === "pendiente").length
        const overdue = payments.filter((p) => p.status === "vencido").length
        const totalAmount = payments.reduce((sum, p) => sum + p.amount, 0)
        const paidAmount = payments.reduce((sum, p) => sum + p.paidAmount, 0)
        const pendingAmount = totalAmount - paidAmount

        return {
          total,
          paid,
          pending,
          overdue,
          totalAmount,
          paidAmount,
          pendingAmount,
        }
      }),
      catchError((error) => {
        this.logger.error("Error getting payment stats:", error)
        return of({
          total: 0,
          paid: 0,
          pending: 0,
          overdue: 0,
          totalAmount: 0,
          paidAmount: 0,
          pendingAmount: 0,
        })
      }),
    )
  }
}
