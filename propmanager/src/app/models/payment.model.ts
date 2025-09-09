export type PaymentStatus = "pendiente" | "pagado" | "vencido" | "cancelado"
export type PaymentMethod = "efectivo" | "transferencia" | "tarjeta" | "cheque"
export type PaymentConcept = "sena" | "pago_parcial" | "pago_total" | "limpieza" | "deposito"
export type PaymentType = "payment" | "refund"

export interface Payment {
  id?: string
  reservationId: string
  propertyId: string
  amount: number
  paidAmount: number
  remainingAmount: number
  status: PaymentStatus
  method: PaymentMethod
  concept: PaymentConcept
  type: PaymentType
  description?: string
  dueDate: Date
  paidDate?: Date
  createdAt: Date
  updatedAt: Date
  guestName?: string
  propertyName?: string
}

export interface CreatePaymentRequest {
  reservationId: string
  propertyId: string
  amount: number
  method: PaymentMethod
  concept: PaymentConcept
  type: PaymentType
  description?: string
  dueDate: Date
  guestName?: string
  propertyName?: string
}

export interface UpdatePaymentRequest {
  amount?: number
  paidAmount?: number
  remainingAmount?: number
  status?: PaymentStatus
  method?: PaymentMethod
  concept?: PaymentConcept
  description?: string
  dueDate?: Date
  paidDate?: Date
}

export interface PaymentStats {
  total: number
  paid: number
  pending: number
  overdue: number
  totalAmount: number
  paidAmount: number
  pendingAmount: number
}
