import { Component, type OnInit, inject } from "@angular/core"
import { CommonModule } from "@angular/common"
import { FormBuilder, type FormGroup, Validators, ReactiveFormsModule } from "@angular/forms"
import { Router, ActivatedRoute } from "@angular/router"
import { Location } from "@angular/common"

// Material Design Imports
import { MatFormFieldModule } from "@angular/material/form-field"
import { MatInputModule } from "@angular/material/input"
import { MatSelectModule } from "@angular/material/select"
import { MatButtonModule } from "@angular/material/button"
import { MatCardModule } from "@angular/material/card"
import { MatIconModule } from "@angular/material/icon"
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner"
import { MatCheckboxModule } from "@angular/material/checkbox"
import { MatDividerModule } from "@angular/material/divider"
import { MatChipsModule } from "@angular/material/chips"
import { MatSnackBar } from "@angular/material/snack-bar"
import { MatStepperModule } from "@angular/material/stepper"

// Services
import { PropertyService } from "../../../core/services/property.service"
import { AuthService } from "../../../core/services/auth.service"

// Models
import type {
  Property,
  PropertyType,
  PropertyStatus,
  PropertyAmenity,
  CreatePropertyRequest,
  UpdatePropertyRequest,
} from "../../../models/property.model"

@Component({
  selector: "app-property-form",
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatCheckboxModule,
    MatDividerModule,
    MatChipsModule,
    MatStepperModule,
  ],
  templateUrl: "./property-form.component.html",
  styleUrls: ["./property-form.component.scss"],
})
export class PropertyFormComponent implements OnInit {
  private fb = inject(FormBuilder)
  private router = inject(Router)
  private route = inject(ActivatedRoute)
  private location = inject(Location)
  private propertyService = inject(PropertyService)
  public authService = inject(AuthService)
  private snackBar = inject(MatSnackBar)

  // Forms
  basicInfoForm!: FormGroup
  locationForm!: FormGroup
  pricingForm!: FormGroup
  amenitiesForm!: FormGroup
  rulesForm!: FormGroup

  // Data
  property: Property | null = null
  availableAmenities: PropertyAmenity[] = []
  selectedAmenities: PropertyAmenity[] = []

  // State
  loading = false
  saving = false
  isEditMode = false
  propertyId: string | null = null

  // Options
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

  ngOnInit(): void {
    this.initializeForms()
    this.loadAvailableAmenities()
    this.checkEditMode()
  }

  private initializeForms(): void {
    this.basicInfoForm = this.fb.group({
      title: ["", [Validators.required, Validators.minLength(3)]],
      description: ["", [Validators.required, Validators.minLength(10)]],
      type: ["", Validators.required],
      bedrooms: [1, [Validators.required, Validators.min(0)]],
      bathrooms: [1, [Validators.required, Validators.min(1)]],
      maxGuests: [2, [Validators.required, Validators.min(1)]],
      area: [50, [Validators.required, Validators.min(1)]],
      status: ["disponible", Validators.required],
    })

    this.locationForm = this.fb.group({
      address: ["", Validators.required],
      city: ["", Validators.required],
      state: ["", Validators.required],
      country: ["Argentina", Validators.required],
      zipCode: [""],
    })

    this.pricingForm = this.fb.group({
      basePrice: [0, [Validators.required, Validators.min(1)]],
      cleaningFee: [0, Validators.min(0)],
      securityDeposit: [0, Validators.min(0)],
      extraGuestFee: [0, Validators.min(0)],
      serviceFee: [0, Validators.min(0)],
      taxRate: [21, [Validators.min(0), Validators.max(100)]],
      commissionRate: [10, [Validators.min(0), Validators.max(100)]],
      currency: ["ARS", Validators.required],
    })

    this.rulesForm = this.fb.group({
      checkInTime: ["15:00", Validators.required],
      checkOutTime: ["11:00", Validators.required],
      smokingAllowed: [false],
      petsAllowed: [false],
      partiesAllowed: [false],
      additionalRules: [""],
    })

    this.amenitiesForm = this.fb.group({
      selectedAmenities: [[]],
    })
  }

  private loadAvailableAmenities(): void {
    this.propertyService.getAvailableAmenities().subscribe({
      next: (amenities) => {
        this.availableAmenities = amenities
      },
      error: (error) => {
        console.error("Error loading amenities:", error)
      },
    })
  }

  private checkEditMode(): void {
    const id = this.route.snapshot.paramMap.get("id")
    if (id) {
      this.isEditMode = true
      this.propertyId = id
      this.loadProperty(id)
    }
  }

  private loadProperty(id: string): void {
    this.loading = true
    this.propertyService.getProperty(id).subscribe({
      next: (property) => {
        if (property) {
          this.property = property
          this.populateForm(property)
        } else {
          this.snackBar.open("Propiedad no encontrada", "Cerrar", { duration: 3000 })
          this.router.navigate(["/propiedades"])
        }
        this.loading = false
      },
      error: (error) => {
        console.error("Error loading property:", error)
        this.snackBar.open("Error cargando la propiedad", "Cerrar", { duration: 3000 })
        this.loading = false
      },
    })
  }

  private populateForm(property: Property): void {
    // Basic Info
    this.basicInfoForm.patchValue({
      title: property.title,
      description: property.description,
      type: property.type,
      bedrooms: property.bedrooms,
      bathrooms: property.bathrooms,
      maxGuests: property.maxGuests,
      area: property.area,
      status: property.status,
    })

    // Location
    this.locationForm.patchValue({
      address: property.location.address,
      city: property.location.city,
      state: property.location.state,
      country: property.location.country,
      zipCode: property.location.zipCode,
    })

    // Pricing
    this.pricingForm.patchValue({
      basePrice: property.pricing.basePrice,
      cleaningFee: property.pricing.cleaningFee || 0,
      securityDeposit: property.pricing.securityDeposit || 0,
      extraGuestFee: property.pricing.extraGuestFee || 0,
      serviceFee: property.pricing.serviceFee || 0,
      taxRate: property.pricing.taxRate || 21,
      commissionRate: property.pricing.commissionRate || 10,
      currency: property.pricing.currency || "ARS",
    })

    // Rules
    this.rulesForm.patchValue({
      checkInTime: property.rules.checkInTime,
      checkOutTime: property.rules.checkOutTime,
      smokingAllowed: property.rules.smokingAllowed,
      petsAllowed: property.rules.petsAllowed,
      partiesAllowed: property.rules.partiesAllowed,
      additionalRules: property.rules.additionalRules,
    })

    // Amenities
    this.selectedAmenities = property.amenities || []
    this.amenitiesForm.patchValue({
      selectedAmenities: this.selectedAmenities.map((a) => a.id),
    })
  }

  toggleAmenity(amenity: PropertyAmenity): void {
    const index = this.selectedAmenities.findIndex((a) => a.id === amenity.id)
    if (index > -1) {
      this.selectedAmenities.splice(index, 1)
    } else {
      this.selectedAmenities.push(amenity)
    }

    this.amenitiesForm.patchValue({
      selectedAmenities: this.selectedAmenities.map((a) => a.id),
    })
  }

  isAmenitySelected(amenity: PropertyAmenity): boolean {
    return this.selectedAmenities.some((a) => a.id === amenity.id)
  }

  isFormValid(): boolean {
    return this.basicInfoForm.valid && this.locationForm.valid && this.pricingForm.valid && this.rulesForm.valid
  }

  async onSubmit(): Promise<void> {
    if (!this.isFormValid()) {
      this.snackBar.open("Por favor complete todos los campos requeridos", "Cerrar", { duration: 3000 })
      return
    }

    this.saving = true

    try {
      const currentUser = await this.authService.getCurrentUser()
      if (!currentUser) {
        throw new Error("Usuario no autenticado")
      }

      if (this.isEditMode && this.propertyId) {
        const updateData: UpdatePropertyRequest = {
          ...this.basicInfoForm.value,
          location: this.locationForm.value,
          pricing: this.pricingForm.value,
          rules: this.rulesForm.value,
          amenities: this.selectedAmenities,
        }

        await this.propertyService.updateProperty(this.propertyId, updateData).toPromise()
        this.snackBar.open("Propiedad actualizada exitosamente", "Cerrar", { duration: 3000 })
      } else {
        const createData: CreatePropertyRequest = {
          ...this.basicInfoForm.value,
          location: this.locationForm.value,
          pricing: this.pricingForm.value,
          rules: this.rulesForm.value,
          amenities: this.selectedAmenities,
        }

        await this.propertyService.createProperty(createData).toPromise()
        this.snackBar.open("Propiedad creada exitosamente", "Cerrar", { duration: 3000 })
      }

      this.router.navigate(["/propiedades"])
    } catch (error) {
      console.error("Error saving property:", error)
      this.snackBar.open("Error guardando la propiedad", "Cerrar", { duration: 3000 })
    } finally {
      this.saving = false
    }
  }

  onCancel(): void {
    this.location.back()
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: "ARS",
    }).format(amount)
  }
}
