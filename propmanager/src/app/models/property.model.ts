// v2.5 - Modelo simplificado sin imágenes
export type PropertyType = "apartamento" | "casa" | "estudio" | "villa" | "duplex" | "loft"
export type PropertyStatus = "disponible" | "ocupada" | "mantenimiento" | "inactiva"

export interface PropertyLocation {
  address: string
  city: string
  state: string
  country: string
  zipCode?: string
  coordinates?: {
    lat: number
    lng: number
  }
}

export interface PropertyPricing {
  basePrice: number
  currency: string
  cleaningFee: number
  extraGuestFee: number
  extraGuestThreshold?: number
  serviceFee?: number
  securityDeposit?: number
  taxRate?: number
  commissionRate: number
  weeklyDiscount?: number
  monthlyDiscount?: number
  seasonalRates?: SeasonalRate[]
}

export interface PropertyAmenity {
  id: string
  name: string
  icon?: string
  category?: string
}

export interface PropertyTask {
  id: string
  title: string
  description?: string
  category: "limpieza" | "preparacion" | "mantenimiento" | "otros"
  isRequired: boolean
  order: number
}

export interface SeasonalRate {
  name: string
  startDate: Date
  endDate: Date
  priceMultiplier: number
}

export interface PropertyRules {
  checkInTime: string
  checkOutTime: string
  smokingAllowed: boolean
  petsAllowed: boolean
  partiesAllowed: boolean
  additionalRules?: string
}

export interface Property {
  id?: string
  title: string
  description: string
  type: PropertyType
  status: PropertyStatus

  // Location
  location: PropertyLocation

  // Propiedades básicas
  bedrooms: number
  bathrooms: number
  maxGuests: number
  area: number
  isActive: boolean

  // Capacity and features (mantenido para compatibilidad)
  capacity: {
    maxGuests: number
    bedrooms: number
    bathrooms: number
    beds: number
  }

  // Pricing
  pricing: PropertyPricing

  // Availability
  availability: {
    isActive: boolean
    blockedDates?: Date[]
    minimumStay: number
    maximumStay?: number
    advanceBooking: number
    instantBooking: boolean
  }

  // Amenities
  amenities: PropertyAmenity[]

  // Rules and policies
  rules: PropertyRules

  // Tareas predefinidas por propiedad
  predefinedTasks?: PropertyTask[]

  // Administration
  ownerId: string
  managerId?: string

  // Timestamps
  createdAt?: Date
  updatedAt?: Date
}

export interface CreatePropertyRequest {
  title: string
  description: string
  type: PropertyType
  location: PropertyLocation
  bedrooms: number
  bathrooms: number
  maxGuests: number
  area: number
  amenities: PropertyAmenity[]
  pricing: PropertyPricing
  rules: PropertyRules
  assignedAdmin?: string
  predefinedTasks?: PropertyTask[]
}

export interface UpdatePropertyRequest {
  title?: string
  description?: string
  type?: PropertyType
  status?: PropertyStatus
  location?: PropertyLocation
  bedrooms?: number
  bathrooms?: number
  maxGuests?: number
  area?: number
  amenities?: PropertyAmenity[]
  pricing?: PropertyPricing
  rules?: PropertyRules
  assignedAdmin?: string
  predefinedTasks?: PropertyTask[]
}

export interface PropertyFilters {
  search?: string
  type?: PropertyType
  status?: PropertyStatus
  city?: string
  minPrice?: number
  maxPrice?: number
  minGuests?: number
  maxGuests?: number
  amenities?: string[]
}

export interface PropertyStats {
  total: number
  available: number
  occupied: number
  maintenance: number
  inactive: number
  averagePrice: number
  occupancyRate: number
  averageOccupancy: number
  totalRevenue: number
}
