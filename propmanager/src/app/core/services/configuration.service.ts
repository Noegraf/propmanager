import { Injectable } from "@angular/core"
import { type Observable, of } from "rxjs"
import { map, catchError } from "rxjs/operators"
import { FirestoreService } from "./firestore.service"
import { inject } from "@angular/core"

export interface Configuration {
  id?: string
  exchangeRate: number
  defaultCurrency: "ARS" | "USD"
  taxRate: number
  commissionRate: number
  cleaningFeeDefault: number
  serviceFeeDefault: number
  securityDepositDefault: number
  minimumStayDefault: number
  maximumStayDefault: number
  weeklyDiscountDefault: number
  monthlyDiscountDefault: number
  additionalGuestFeeDefault: number
  additionalGuestThresholdDefault: number
  checkInTime: string
  checkOutTime: string
  checkInTimeDefault: string
  checkOutTimeDefault: string
  cancellationPolicy: string
  cancellationPolicyDefault: string
  paymentTermsDefault: string
  paymentMethods: string[]
  languages: string[]
  timezone: string
  dateFormat: string
  currencyFormat: string
  emailNotificationsEnabled: boolean
  smsNotificationsEnabled: boolean
  autoConfirmReservations: boolean
  requireDepositForReservations: boolean
  allowPartialPayments: boolean
  createdAt?: Date
  updatedAt?: Date
}

export interface AppConfig {
  defaultCurrency: "ARS" | "USD"
  exchangeRate: number
  serviceCommission: number
  cleaningFee: number
  latePaymentSurcharge: number
  refundProcessingDays: number
}

@Injectable({
  providedIn: "root",
})
export class ConfigurationService {
  private firestoreService: FirestoreService
  private configId = "system-config"
  private defaultConfig: Configuration = {
    id: "system-config",
    exchangeRate: 1200,
    defaultCurrency: "ARS",
    taxRate: 21,
    commissionRate: 15,
    cleaningFeeDefault: 5000,
    serviceFeeDefault: 2000,
    securityDepositDefault: 10000,
    minimumStayDefault: 1,
    maximumStayDefault: 30,
    weeklyDiscountDefault: 10,
    monthlyDiscountDefault: 20,
    additionalGuestFeeDefault: 1000,
    additionalGuestThresholdDefault: 2,
    checkInTime: "15:00",
    checkOutTime: "11:00",
    checkInTimeDefault: "15:00",
    checkOutTimeDefault: "11:00",
    cancellationPolicy: "flexible",
    cancellationPolicyDefault: "flexible",
    paymentTermsDefault: "50% al confirmar, 50% al check-in",
    paymentMethods: ["efectivo", "transferencia", "tarjeta"],
    languages: ["es", "en"],
    timezone: "America/Argentina/Buenos_Aires",
    dateFormat: "DD/MM/YYYY",
    currencyFormat: "es-AR",
    emailNotificationsEnabled: true,
    smsNotificationsEnabled: false,
    autoConfirmReservations: false,
    requireDepositForReservations: true,
    allowPartialPayments: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  private mockConfig: AppConfig = {
    defaultCurrency: "ARS",
    exchangeRate: 1200,
    serviceCommission: 15,
    cleaningFee: 3000,
    latePaymentSurcharge: 5,
    refundProcessingDays: 7,
  }

  constructor() {
    this.firestoreService = inject(FirestoreService)
  }

  getConfiguration(): Observable<AppConfig> {
    return this.firestoreService.getById<AppConfig>("configuration", this.configId).pipe(
      map((config) => {
        if (!config) {
          // Return default configuration if none exists
          return this.mockConfig
        }
        return config
      }),
      catchError(() => {
        // Return default configuration on error
        return of(this.mockConfig)
      }),
    )
  }

  updateConfiguration(config: Partial<Configuration>): Observable<void> {
    const updateData = {
      ...config,
      updatedAt: new Date(),
    }
    return this.firestoreService.update("configuration", this.configId, updateData)
  }

  createConfiguration(config: Configuration): Observable<string> {
    const configData = {
      ...config,
      id: this.configId,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    // Fix: Use only 2 arguments for create method
    return this.firestoreService.create("configuration", configData)
  }

  saveConfiguration(config: AppConfig): Observable<void> {
    this.mockConfig = config
    console.log("Configuration saved:", config)
    return of(void 0)
  }

  formatCurrency(amount: number, currency: "ARS" | "USD" = "ARS"): string {
    if (currency === "USD") {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(amount)
    } else {
      return new Intl.NumberFormat("es-AR", {
        style: "currency",
        currency: "ARS",
      }).format(amount)
    }
  }

  convertCurrency(amount: number, from: "ARS" | "USD", to: "ARS" | "USD", exchangeRate: number): number {
    if (from === to) return amount
    if (from === "USD" && to === "ARS") return amount * exchangeRate
    if (from === "ARS" && to === "USD") return amount / exchangeRate
    return amount
  }
}
