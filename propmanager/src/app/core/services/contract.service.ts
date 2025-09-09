import { Injectable, inject } from "@angular/core"
import { type Observable, throwError, of } from "rxjs"
import { map } from "rxjs/operators"
import { FirestoreService } from "./firestore.service"
import { AuthService } from "./auth.service"
import { LoggerService } from "./logger.service"
import type { Contract, ContractTemplate } from "../../models/contract.model"

@Injectable({
  providedIn: "root",
})
export class ContractService {
  private firestoreService = inject(FirestoreService)
  private authService = inject(AuthService)
  private logger = inject(LoggerService)

  // Contract CRUD Operations
  getContracts(): Observable<Contract[]> {
    return this.firestoreService.getAll<Contract>("contracts")
  }

  getContractById(id: string): Observable<Contract | null> {
    return this.firestoreService.getById<Contract>("contracts", id)
  }

  createContract(contractData: Partial<Contract>): Observable<string> {
    const currentUser = this.authService.getCurrentUser()
    if (!currentUser) {
      return throwError(() => new Error("Usuario no autenticado"))
    }

    const contract: Omit<Contract, "id"> = {
      tenantId: currentUser.id,
      reservationId: contractData.reservationId || "",
      propertyId: contractData.propertyId || "",
      templateId: contractData.templateId || "",
      type: contractData.type || "estandar",
      title: contractData.title || "Nuevo Contrato",
      content: contractData.content || "",
      variables: contractData.variables || [],
      status: "borrador",
      version: 1,
      metadata: {
        author: currentUser.displayName || `${currentUser.firstName} ${currentUser.lastName}` || currentUser.email,
        lastModifiedBy:
          currentUser.displayName || `${currentUser.firstName} ${currentUser.lastName}` || currentUser.email,
        wordCount: 0,
        pageCount: 1,
        language: "es",
        tags: [],
        customFields: {},
      },
      createdAt: new Date(),
      updatedAt: new Date(),
      expiresAt: contractData.expiresAt,
    }

    return this.firestoreService.create("contracts", contract)
  }

  updateContract(id: string, updates: Partial<Contract>): Observable<void> {
    const currentUser = this.authService.getCurrentUser()
    if (!currentUser) {
      return throwError(() => new Error("Usuario no autenticado"))
    }

    const updateData = {
      ...updates,
      updatedAt: new Date(),
      "metadata.lastModifiedBy":
        currentUser.displayName || `${currentUser.firstName} ${currentUser.lastName}` || currentUser.email,
    }

    return this.firestoreService.update("contracts", id, updateData)
  }

  deleteContract(id: string): Observable<void> {
    return this.firestoreService.delete("contracts", id)
  }

  // Download contract as PDF
  downloadContract(id: string): Observable<Blob> {
    // Mock PDF generation
    const mockPdfContent = "Mock PDF content for contract " + id
    const blob = new Blob([mockPdfContent], { type: "application/pdf" })
    return of(blob)
  }

  // Contract Templates
  getTemplates(): Observable<ContractTemplate[]> {
    return this.firestoreService.getAll<ContractTemplate>("contract-templates")
  }

  // Contract Statistics
  getContractStats(): Observable<{
    total: number
    byStatus: Record<string, number>
    byType: Record<string, number>
  }> {
    return this.getContracts().pipe(
      map((contracts) => {
        const stats = {
          total: contracts.length,
          byStatus: {} as Record<string, number>,
          byType: {} as Record<string, number>,
        }

        contracts.forEach((contract) => {
          stats.byStatus[contract.status] = (stats.byStatus[contract.status] || 0) + 1
          stats.byType[contract.type] = (stats.byType[contract.type] || 0) + 1
        })

        return stats
      }),
    )
  }
}
