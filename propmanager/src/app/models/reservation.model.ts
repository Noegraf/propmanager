export type ReservationStatus = "pendiente" | "confirmada" | "en_curso" | "completada" | "cancelada"
export type PaymentStatus = "pendiente" | "parcial" | "pagado" | "vencido"

export interface GuestInfo {
  name: string
  email?: string
  phone: string
  document?: string
}

export interface PricingDetails {
  basePrice: number
  cleaningFee?: number
  serviceFee?: number
  taxes?: number
  discounts?: number
  totalAmount: number
}

export interface Reservation {
  id?: string
  propertyId: string
  guestInfo: GuestInfo
  startDate: Date
  endDate: Date
  guests: number
  status: ReservationStatus
  paymentStatus: PaymentStatus
  pricing?: PricingDetails
  notes?: string
  specialRequests?: string
  checkInTime?: string
  checkOutTime?: string
  createdAt: Date
  updatedAt: Date
  confirmedAt?: Date
  cancelledAt?: Date
  cancellationReason?: string
  source?: string
}

export interface CreateReservationRequest {
  propertyId: string
  guestInfo: GuestInfo
  startDate: Date
  endDate: Date
  guests: number
  status: ReservationStatus
  paymentStatus: PaymentStatus
  pricing?: PricingDetails
  notes?: string
  specialRequests?: string
  source?: string
}

export interface UpdateReservationRequest {
  guestInfo?: Partial<GuestInfo>
  startDate?: Date
  endDate?: Date
  guests?: number
  status?: ReservationStatus
  paymentStatus?: PaymentStatus
  pricing?: PricingDetails
  notes?: string
  specialRequests?: string
  checkInTime?: string
  checkOutTime?: string
  confirmedAt?: Date
  cancelledAt?: Date
  cancellationReason?: string
}

export interface ReservationWithDetails extends Reservation {
  propertyName: string
  propertyTitle: string
  propertyLocation: string
  totalPayments: number
  pendingPayments: number
  paymentProgress: number
  taskProgress: number
  daysUntilCheckIn: number
  nights: number
  isActive: boolean
}

export interface ReservationStats {
  total: number
  pendiente: number
  parcial: number
  pagado: number
  totalRevenue: number
}

export interface PricingRequest {
  propertyId: string
  startDate: Date
  endDate: Date
  guests: number
}

export interface ReservationPricing {
  basePrice: number
  cleaningFee: number
  serviceFee: number
  taxes: number
  totalAmount: number
}
