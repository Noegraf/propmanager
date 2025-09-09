import { Injectable, inject } from "@angular/core"
import { Observable } from "rxjs"

import { PropertyService } from "./property.service"
import { LoggerService } from "./logger.service"
import type { PricingDetails, PricingRequest } from "../../models/reservation.model"

@Injectable({
  providedIn: "root",
})
export class PricingService {
  private propertyService = inject(PropertyService)
  private logger = inject(LoggerService)

  calculateReservationPricing(request: PricingRequest): Promise<PricingDetails> {
    return new Promise((resolve, reject) => {
      try {
        // Get property details
        this.propertyService.getProperty(request.propertyId).subscribe({
          next: (property) => {
            if (!property) {
              reject(new Error("Property not found"))
              return
            }

            // Calculate nights
            const nights = Math.ceil((request.endDate.getTime() - request.startDate.getTime()) / (1000 * 60 * 60 * 24))

            // Base price calculation
            const basePrice = (property.pricing?.basePrice || 100) * nights

            // Additional fees
            const cleaningFee = property.pricing?.cleaningFee || 50
            const serviceFee = basePrice * 0.1 // 10% service fee
            const taxes = basePrice * 0.21 // 21% tax

            // Calculate total
            const totalAmount = basePrice + cleaningFee + serviceFee + taxes

            const pricing: PricingDetails = {
              basePrice,
              cleaningFee,
              serviceFee,
              taxes,
              totalAmount,
            }

            resolve(pricing)
          },
          error: (error) => {
            this.logger.error("Error calculating pricing", error)
            reject(error)
          },
        })
      } catch (error) {
        this.logger.error("Error in pricing calculation", error)
        reject(error)
      }
    })
  }

  // Get pricing for multiple properties
  getBulkPricing(requests: PricingRequest[]): Observable<PricingDetails[]> {
    const pricingPromises = requests.map((request) => this.calculateReservationPricing(request))
    return new Observable((observer) => {
      Promise.all(pricingPromises)
        .then((results) => {
          observer.next(results)
          observer.complete()
        })
        .catch((error) => {
          observer.error(error)
        })
    })
  }
}
