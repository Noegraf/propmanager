import { Injectable, inject } from "@angular/core"
import { type Observable, of } from "rxjs"
import { delay } from "rxjs/operators"
import { FirestoreService } from "./firestore.service"
import { LoggerService } from "./logger.service"
import type { Property, PropertyType, PropertyStatus } from "../../models/property.model"
import type { Reservation } from "../../models/reservation.model"

export interface PropertyAvailability {
  property: Property
  isAvailable: boolean
  occupancyRate: number
  occupiedNights: number
  totalNights: number
  currentReservation?: Reservation
  nextAvailableDate?: Date
  upcomingReservations: Reservation[]
  monthlyRevenue: number
  averageNightlyRate: number
}

export interface AvailabilityCalendarDay {
  date: Date
  isAvailable: boolean
  isCurrentMonth: boolean
  isToday: boolean
  occupancyRate: number
  revenue: number
  reservations: Reservation[]
}

export interface OccupancyStats {
  totalProperties: number
  occupiedProperties: number
  availableProperties: number
  averageOccupancyRate: number
  totalRevenue: number
  projectedRevenue: number
  topPerformingProperty?: Property
  lowPerformingProperties: Property[]
}

export interface AvailabilityCheckResult {
  isAvailable: boolean
  conflictingReservations: Reservation[]
  availableFrom?: Date
  availableUntil?: Date
}

@Injectable({
  providedIn: "root",
})
export class AvailabilityService {
  private firestoreService = inject(FirestoreService)
  private logger = inject(LoggerService)

  getAllPropertiesAvailability(): Observable<PropertyAvailability[]> {
    const mockProperty: Property = {
      id: "1",
      title: "Apartamento Centro",
      description: "Moderno apartamento",
      type: "apartamento" as PropertyType,
      status: "disponible" as PropertyStatus,
      isActive: true,
      ownerId: "owner1",
      location: {
        address: "Calle 123",
        city: "Buenos Aires",
        state: "CABA",
        country: "Argentina",
        zipCode: "1000",
      },
      bedrooms: 2,
      bathrooms: 1,
      maxGuests: 4,
      area: 65,
      capacity: {
        maxGuests: 4,
        bedrooms: 2,
        bathrooms: 1,
        beds: 2,
      },
      availability: {
        isActive: true,
        minimumStay: 1,
        advanceBooking: 30,
        instantBooking: false,
      },
      amenities: [],
      rules: {
        checkInTime: "15:00",
        checkOutTime: "11:00",
        smokingAllowed: false,
        petsAllowed: false,
        partiesAllowed: false,
      },
      pricing: {
        basePrice: 8500,
        currency: "ARS",
        cleaningFee: 1500,
        extraGuestFee: 1000,
        commissionRate: 18,
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    return of([
      {
        property: mockProperty,
        isAvailable: true,
        occupancyRate: 75,
        occupiedNights: 22,
        totalNights: 30,
        upcomingReservations: [],
        monthlyRevenue: 25500,
        averageNightlyRate: 8500,
      },
    ]).pipe(delay(500))
  }

  getCalendarData(year: string, month: string): Observable<AvailabilityCalendarDay[]> {
    const yearNum = Number.parseInt(year, 10)
    const monthNum = Number.parseInt(month, 10)

    const days: AvailabilityCalendarDay[] = []
    const daysInMonth = new Date(yearNum, monthNum + 1, 0).getDate()

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(yearNum, monthNum, day)
      days.push({
        date,
        isAvailable: Math.random() > 0.3,
        isCurrentMonth: true,
        isToday: date.toDateString() === new Date().toDateString(),
        occupancyRate: Math.floor(Math.random() * 100),
        revenue: Math.floor(Math.random() * 10000),
        reservations: [],
      })
    }

    return of(days).pipe(delay(500))
  }

  getOccupancyStats(): Observable<OccupancyStats> {
    const topProperty: Property = {
      id: "1",
      title: "Villa Premium",
      description: "Luxury villa",
      type: "villa" as PropertyType,
      status: "disponible" as PropertyStatus,
      isActive: true,
      ownerId: "owner1",
      location: {
        address: "Premium St 456",
        city: "Buenos Aires",
        state: "CABA",
        country: "Argentina",
        zipCode: "1000",
      },
      bedrooms: 4,
      bathrooms: 3,
      maxGuests: 8,
      area: 200,
      capacity: {
        maxGuests: 8,
        bedrooms: 4,
        bathrooms: 3,
        beds: 4,
      },
      availability: {
        isActive: true,
        minimumStay: 2,
        advanceBooking: 60,
        instantBooking: true,
      },
      amenities: [],
      rules: {
        checkInTime: "15:00",
        checkOutTime: "11:00",
        smokingAllowed: false,
        petsAllowed: true,
        partiesAllowed: false,
      },
      pricing: {
        basePrice: 25000,
        currency: "ARS",
        cleaningFee: 3000,
        extraGuestFee: 2000,
        commissionRate: 18,
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    return of({
      totalProperties: 10,
      occupiedProperties: 7,
      availableProperties: 3,
      averageOccupancyRate: 70,
      totalRevenue: 150000,
      projectedRevenue: 180000,
      topPerformingProperty: topProperty,
      lowPerformingProperties: [],
    }).pipe(delay(500))
  }

  checkAvailabilityForDates(propertyId: string, startDate: Date, endDate: Date): Observable<AvailabilityCheckResult> {
    return of({
      isAvailable: Math.random() > 0.3,
      conflictingReservations: [],
      availableFrom: new Date(),
      availableUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    }).pipe(delay(300))
  }

  checkAvailabilityForProperty(propertyId: string, dates: Date[]): Observable<boolean[]> {
    return of(dates.map(() => Math.random() > 0.3)).pipe(delay(300))
  }
}
