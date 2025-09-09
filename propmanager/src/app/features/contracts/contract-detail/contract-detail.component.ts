import { Component, type OnInit, inject } from "@angular/core"
import { CommonModule } from "@angular/common"
import { ActivatedRoute, Router, RouterModule } from "@angular/router"
import { MatCardModule } from "@angular/material/card"
import { MatButtonModule } from "@angular/material/button"
import { MatIconModule } from "@angular/material/icon"
import { MatChipsModule } from "@angular/material/chips"
import { MatMenuModule } from "@angular/material/menu"
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner"
import { MatSnackBar } from "@angular/material/snack-bar"

import { ContractService } from "../../../core/services/contract.service"
import { LoggerService } from "../../../core/services/logger.service"
import type { Contract } from "../../../models/contract.model"

@Component({
  selector: "app-contract-detail",
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatMenuModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: "./contract-detail.component.html",
  styleUrls: ["./contract-detail.component.scss"],
})
export class ContractDetailComponent implements OnInit {
  private route = inject(ActivatedRoute)
  private router = inject(Router)
  private contractService = inject(ContractService)
  private logger = inject(LoggerService)
  private snackBar = inject(MatSnackBar)

  contract: Contract | null = null
  loading = true
  error = ""

  ngOnInit(): void {
    const contractId = this.route.snapshot.paramMap.get("id")
    if (contractId) {
      this.loadContract(contractId)
    } else {
      this.error = "ID de contrato no válido"
      this.loading = false
    }
  }

  private loadContract(id: string): void {
    this.loading = true
    this.contractService.getContractById(id).subscribe({
      next: (contract) => {
        this.contract = contract
        this.loading = false
      },
      error: (error: any) => {
        this.logger.error("Error loading contract", error)
        this.error = "Error cargando el contrato"
        this.loading = false
      },
    })
  }

  editContract(): void {
    if (this.contract?.id) {
      this.router.navigate(["/contracts", this.contract.id, "edit"])
    }
  }

  downloadContract(): void {
    if (!this.contract?.id) return

    this.contractService.downloadContract(this.contract.id).subscribe({
      next: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement("a")
        link.href = url
        link.download = `contrato-${this.contract!.title}.pdf`
        link.click()
        window.URL.revokeObjectURL(url)

        this.snackBar.open("Contrato descargado", "Cerrar", { duration: 3000 })
      },
      error: (error: any) => {
        this.logger.error("Error downloading contract", error)
        this.snackBar.open("Error descargando el contrato", "Cerrar", { duration: 3000 })
      },
    })
  }

  deleteContract(): void {
    if (!this.contract?.id) return

    if (confirm("¿Estás seguro de que quieres eliminar este contrato?")) {
      this.contractService.deleteContract(this.contract.id).subscribe({
        next: () => {
          this.snackBar.open("Contrato eliminado", "Cerrar", { duration: 3000 })
          this.router.navigate(["/contracts"])
        },
        error: (error: any) => {
          this.logger.error("Error deleting contract", error)
          this.snackBar.open("Error eliminando el contrato", "Cerrar", { duration: 3000 })
        },
      })
    }
  }

  getStatusColor(status: string): string {
    switch (status) {
      case "activo":
        return "primary"
      case "firmado":
        return "accent"
      case "borrador":
        return "warn"
      case "vencido":
        return "warn"
      case "cancelado":
        return "warn"
      default:
        return ""
    }
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      borrador: "Borrador",
      activo: "Activo",
      firmado: "Firmado",
      vencido: "Vencido",
      cancelado: "Cancelado",
    }
    return labels[status] || status
  }

  getTypeLabel(type: string): string {
    const labels: Record<string, string> = {
      estandar: "Estándar",
      premium: "Premium",
      extendida: "Estadía Extendida",
      personalizado: "Personalizado",
    }
    return labels[type] || type
  }

  formatDate(date: Date | string): string {
    const d = typeof date === "string" ? new Date(date) : date
    return d.toLocaleDateString("es-ES", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  goBack(): void {
    this.router.navigate(["/contracts"])
  }
}
