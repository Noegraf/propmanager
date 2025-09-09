import { Injectable, inject } from "@angular/core"
import { type Observable, BehaviorSubject, map, switchMap, of, catchError } from "rxjs"
import { FirestoreService } from "./firestore.service"
import { AuthService } from "./auth.service"
import { LoggerService } from "./logger.service"
import type {
  Property,
  PropertyStats,
  PropertyFilters,
  PropertyAmenity,
  CreatePropertyRequest,
  UpdatePropertyRequest,
} from "../../models/property.model"

@Injectable({
  providedIn: "root",
})
export class PropertyService {
  private firestoreService = inject(FirestoreService)
  private authService = inject(AuthService)
  private logger = inject(LoggerService)

  private propertiesSubject = new BehaviorSubject<Property[]>([])
  public properties$ = this.propertiesSubject.asObservable()

  private availableAmenities: PropertyAmenity[] = [
    { id: "wifi", name: "WiFi", icon: "wifi", category: "connectivity" },
    { id: "aire_acondicionado", name: "Aire Acondicionado", icon: "ac_unit", category: "climate" },
    { id: "cocina", name: "Cocina", icon: "kitchen", category: "kitchen" },
    { id: "tv", name: "TV", icon: "tv", category: "entertainment" },
    { id: "lavadora", name: "Lavadora", icon: "local_laundry_service", category: "laundry" },
    { id: "jardin", name: "Jardín", icon: "grass", category: "outdoor" },
    { id: "parrilla", name: "Parrilla", icon: "outdoor_grill", category: "outdoor" },
    { id: "piscina", name: "Piscina", icon: "pool", category: "luxury" },
    { id: "gimnasio", name: "Gimnasio", icon: "fitness_center", category: "luxury" },
    { id: "estacionamiento", name: "Estacionamiento", icon: "local_parking", category: "basic" },
    { id: "calefaccion", name: "Calefacción", icon: "whatshot", category: "comfort" },
    { id: "secadora", name: "Secadora", icon: "local_laundry_service", category: "appliances" },
  ]

  constructor() {
    this.loadProperties()
  }

  private loadProperties(): void {
    this.firestoreService
      .getAll<Property>("properties")
      .pipe(
        catchError((error) => {
          this.logger.error("Error loading properties:", error)
          return of([])
        }),
      )
      .subscribe({
        next: (properties: Property[]) => {
          this.logger.info("Properties loaded:", properties)
          this.propertiesSubject.next(properties)
        },
      })
  }

  getProperties(filters?: PropertyFilters): Observable<Property[]> {
    return this.firestoreService.getAll<Property>("properties").pipe(
      map((properties) => {
        if (!filters) return properties

        return properties.filter((property) => {
          if (filters.type && property.type !== filters.type) return false
          if (filters.status && property.status !== filters.status) return false
          if (filters.minPrice && property.pricing.basePrice < filters.minPrice) return false
          if (filters.maxPrice && property.pricing.basePrice > filters.maxPrice) return false
          if (filters.minGuests && property.maxGuests < filters.minGuests) return false
          if (filters.maxGuests && property.maxGuests > filters.maxGuests) return false
          if (filters.city && !property.location.city.toLowerCase().includes(filters.city.toLowerCase())) return false
          if (
            filters.search &&
            !property.title.toLowerCase().includes(filters.search.toLowerCase()) &&
            !property.description.toLowerCase().includes(filters.search.toLowerCase())
          )
            return false

          return true
        })
      }),
      catchError((error) => {
        this.logger.error("Error filtering properties:", error)
        return of([])
      }),
    )
  }

  getProperty(id: string): Observable<Property | null> {
    return this.firestoreService.getById<Property>("properties", id).pipe(
      catchError((error) => {
        this.logger.error("Error getting property:", error)
        return of(null)
      }),
    )
  }

  createProperty(propertyData: CreatePropertyRequest): Observable<string> {
    const currentUser = this.authService.getCurrentUser()
    if (!currentUser) {
      throw new Error("Usuario no autenticado")
    }

    const newProperty: Omit<Property, "id"> = {
      ...propertyData,
      status: "disponible",
      capacity: {
        maxGuests: propertyData.maxGuests,
        bedrooms: propertyData.bedrooms,
        bathrooms: propertyData.bathrooms,
        beds: propertyData.bedrooms, // Asumimos 1 cama por habitación
      },
      availability: {
        isActive: true,
        minimumStay: 1,
        advanceBooking: 30,
        instantBooking: false,
      },
      isActive: true,
      ownerId: currentUser.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    return this.firestoreService.create("properties", newProperty).pipe(
      switchMap((id: string) => {
        this.logger.info("Property created with ID:", id)
        this.loadProperties()
        return of(id)
      }),
      catchError((error) => {
        this.logger.error("Error creating property:", error)
        throw error
      }),
    )
  }

  updateProperty(id: string, updates: UpdatePropertyRequest): Observable<void> {
    const updateData = {
      ...updates,
      updatedAt: new Date(),
    }

    return this.firestoreService.update("properties", id, updateData).pipe(
      switchMap(() => {
        this.logger.info(`Property ${id} updated successfully`)
        this.loadProperties()
        return of(void 0)
      }),
      catchError((error) => {
        this.logger.error("Error updating property:", error)
        throw error
      }),
    )
  }

  deleteProperty(id: string): Observable<void> {
    return this.firestoreService.delete("properties", id).pipe(
      switchMap(() => {
        this.logger.info(`Property ${id} deleted successfully`)
        this.loadProperties()
        return of(void 0)
      }),
      catchError((error) => {
        this.logger.error("Error deleting property:", error)
        throw error
      }),
    )
  }

  updatePropertyStatus(id: string, status: string): Observable<void> {
    return this.updateProperty(id, { status: status as any })
  }

  getPropertyStats(): Observable<PropertyStats> {
    return this.firestoreService.getAll<Property>("properties").pipe(
      map((properties) => {
        const total = properties.length
        const available = properties.filter((p) => p.status === "disponible").length
        const occupied = properties.filter((p) => p.status === "ocupada").length
        const maintenance = properties.filter((p) => p.status === "mantenimiento").length
        const inactive = properties.filter((p) => p.status === "inactiva").length
        const totalRevenue = properties.reduce((sum, p) => sum + p.pricing.basePrice, 0)
        const averagePrice = properties.length > 0 ? totalRevenue / properties.length : 0
        const occupancyRate = total > 0 ? (occupied / total) * 100 : 0

        return {
          total,
          available,
          occupied,
          maintenance,
          inactive,
          totalRevenue,
          averagePrice,
          occupancyRate,
          averageOccupancy: occupancyRate,
        }
      }),
      catchError((error) => {
        this.logger.error("Error getting property stats:", error)
        return of({
          total: 0,
          available: 0,
          occupied: 0,
          maintenance: 0,
          inactive: 0,
          totalRevenue: 0,
          averagePrice: 0,
          occupancyRate: 0,
          averageOccupancy: 0,
        })
      }),
    )
  }

  getAvailableAmenities(): Observable<PropertyAmenity[]> {
    return of(this.availableAmenities)
  }

  searchProperties(searchTerm: string): Observable<Property[]> {
    return this.getProperties({ search: searchTerm })
  }
}
