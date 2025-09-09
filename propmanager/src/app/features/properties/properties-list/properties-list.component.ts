import { Component, type OnInit, inject } from "@angular/core"
import { CommonModule } from "@angular/common"
import { RouterModule, Router } from "@angular/router"
import { FormsModule } from "@angular/forms"
import { MatCardModule } from "@angular/material/card"
import { MatButtonModule } from "@angular/material/button"
import { MatIconModule } from "@angular/material/icon"
import { MatChipsModule } from "@angular/material/chips"
import { MatMenuModule } from "@angular/material/menu"
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner"
import { MatSnackBar, MatSnackBarModule } from "@angular/material/snack-bar"
import { MatFormFieldModule } from "@angular/material/form-field"
import { MatInputModule } from "@angular/material/input"
import { MatSelectModule } from "@angular/material/select"
import { PropertyService } from "../../../core/services/property.service"
import { AuthService } from "../../../core/services/auth.service"
import type { Property, PropertyType, PropertyStatus } from "../../../models/property.model"

@Component({
  selector: "app-properties-list",
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatMenuModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: "./properties-list.component.html",
  styleUrls: ["./properties-list.component.scss"],
})
export class PropertiesListComponent implements OnInit {
  private propertyService = inject(PropertyService)
  private authService = inject(AuthService)
  private router = inject(Router)
  private snackBar = inject(MatSnackBar)

  properties: Property[] = []
  filteredProperties: Property[] = []
  loading = true
  error = ""

  // Filter properties
  searchTerm = ""
  selectedType = ""
  selectedStatus = ""

  // v2.2 - Tipos corregidos para PropertyType
  propertyTypes: { value: PropertyType; label: string }[] = [
    { value: "apartamento", label: "Apartamento" },
    { value: "casa", label: "Casa" },
    { value: "villa", label: "Villa" },
    { value: "estudio", label: "Estudio" },
    { value: "duplex", label: "Duplex" },
    { value: "loft", label: "Loft" },
  ]

  statusOptions: { value: PropertyStatus; label: string }[] = [
    { value: "disponible", label: "Disponible" },
    { value: "ocupada", label: "Ocupada" },
    { value: "mantenimiento", label: "Mantenimiento" },
    { value: "inactiva", label: "Inactiva" },
  ]

  // Computed properties for stats
  get totalProperties(): number {
    return this.properties.length
  }

  get availableProperties(): number {
    return this.properties.filter((p) => p.status === "disponible").length
  }

  get occupiedProperties(): number {
    return this.properties.filter((p) => p.status === "ocupada").length
  }

  ngOnInit(): void {
    this.loadProperties()
  }

  loadProperties(): void {
    this.loading = true
    this.propertyService.getProperties().subscribe({
      next: (properties: Property[]) => {
        this.properties = properties
        this.filteredProperties = properties
        this.loading = false
      },
      error: (error: any) => {
        console.error("Error loading properties:", error)
        this.error = "Error cargando propiedades"
        this.loading = false
        this.snackBar.open("Error cargando propiedades", "Cerrar", { duration: 3000 })
      },
    })
  }

  applyFilters(): void {
    this.filteredProperties = this.properties.filter((property) => {
      const matchesSearch =
        !this.searchTerm ||
        property.title.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        property.description.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        (property.location?.city || "").toLowerCase().includes(this.searchTerm.toLowerCase())

      const matchesType = !this.selectedType || property.type === this.selectedType
      const matchesStatus = !this.selectedStatus || property.status === this.selectedStatus

      return matchesSearch && matchesType && matchesStatus
    })
  }

  getStatusColor(status: string): string {
    switch (status) {
      case "disponible":
        return "primary"
      case "ocupada":
        return "accent"
      case "mantenimiento":
        return "warn"
      case "inactiva":
        return "basic"
      default:
        return "basic"
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case "disponible":
        return "Disponible"
      case "ocupada":
        return "Ocupada"
      case "mantenimiento":
        return "Mantenimiento"
      case "inactiva":
        return "Inactiva"
      default:
        return status
    }
  }

  getPropertyIcon(type: string): string {
    switch (type) {
      case "apartamento":
        return "apartment"
      case "casa":
        return "home"
      case "villa":
        return "villa"
      case "estudio":
        return "business"
      case "duplex":
        return "home_work"
      case "loft":
        return "domain"
      default:
        return "home"
    }
  }

  getTypeLabel(type: string): string {
    const typeOption = this.propertyTypes.find((t) => t.value === type)
    return typeOption ? typeOption.label : type
  }

  viewDetails(propertyId: string): void {
    this.router.navigate(["/propiedades", propertyId])
  }

  editProperty(propertyId: string): void {
    this.router.navigate(["/propiedades", propertyId, "editar"])
  }

  duplicateProperty(property: Property): void {
    // TODO: Implement duplicate functionality
    this.snackBar.open("Funcionalidad de duplicar en desarrollo", "Cerrar", { duration: 3000 })
  }

  archiveProperty(property: Property): void {
    // TODO: Implement archive functionality
    this.snackBar.open("Funcionalidad de archivar en desarrollo", "Cerrar", { duration: 3000 })
  }

  toggleStatus(propertyId: string): void {
    const property = this.filteredProperties.find((p) => p.id === propertyId)
    if (!property) return

    const newStatus = property.status === "disponible" ? "inactiva" : "disponible"

    // v2.3 - Usar subscribe en lugar de then
    this.propertyService.updatePropertyStatus(propertyId, newStatus).subscribe({
      next: () => {
        property.status = newStatus as any
        this.snackBar.open("Estado actualizado correctamente", "Cerrar", { duration: 3000 })
      },
      error: (error: any) => {
        console.error("Error updating property status:", error)
        this.snackBar.open("Error actualizando el estado", "Cerrar", { duration: 3000 })
      },
    })
  }

  deleteProperty(property: Property): void {
    if (!property.id) return

    if (confirm(`¿Estás seguro de que quieres eliminar la propiedad "${property.title}"?`)) {
      // v2.3 - Usar subscribe en lugar de then
      this.propertyService.deleteProperty(property.id).subscribe({
        next: () => {
          this.filteredProperties = this.filteredProperties.filter((p) => p.id !== property.id)
          this.properties = this.properties.filter((p) => p.id !== property.id)
          this.snackBar.open("Propiedad eliminada correctamente", "Cerrar", { duration: 3000 })
        },
        error: (error: any) => {
          console.error("Error deleting property:", error)
          this.snackBar.open("Error eliminando la propiedad", "Cerrar", { duration: 3000 })
        },
      })
    }
  }


  clearFilters(): void {
    this.searchTerm = ""
    this.selectedType = ""
    this.selectedStatus = ""
    this.applyFilters()
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: "ARS",
    }).format(amount)
  }


 navigateToProperties(): void {
    this.router.navigate(["/propiedades/nueva"])
  }

  onImageError(event: Event): void {
    const target = event.target as HTMLImageElement
    if (target) {
      target.src = "/placeholder.svg?height=200&width=300&text=Sin+Imagen"
    }
  }
}

