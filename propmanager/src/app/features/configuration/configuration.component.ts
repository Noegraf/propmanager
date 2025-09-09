import { Component, type OnInit, inject } from "@angular/core"
import { FormBuilder, type FormGroup, Validators, ReactiveFormsModule } from "@angular/forms"
import { MatTabsModule } from "@angular/material/tabs"
import { MatFormFieldModule } from "@angular/material/form-field"
import { MatInputModule } from "@angular/material/input"
import { MatButtonModule } from "@angular/material/button"
import { MatSelectModule } from "@angular/material/select"
import { MatSlideToggleModule } from "@angular/material/slide-toggle"
import { MatCardModule } from "@angular/material/card"
import { MatSnackBar, MatSnackBarModule } from "@angular/material/snack-bar"
import { CommonModule } from "@angular/common"
import { ConfigurationService } from "../../core/services/configuration.service"
import { LoggerService } from "../../core/services/logger.service"
import { MatIconModule } from "@angular/material/icon"
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner"

@Component({
  selector: "app-configuration",
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatTabsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatCardModule,
    MatSnackBarModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: "./configuration.component.html",
  styleUrl: "./configuration.component.scss",
})
export class ConfigurationComponent implements OnInit {
  private fb = inject(FormBuilder)
  private configService = inject(ConfigurationService)
  private snackBar = inject(MatSnackBar)
  public logger = inject(LoggerService)

  // Single form for all configuration
  configForm!: FormGroup

  loading = false
  saving = false

  currencies = [
    { value: "ARS", label: "Peso Argentino (ARS)" },
    { value: "USD", label: "Dólar Estadounidense (USD)" },
    { value: "EUR", label: "Euro (EUR)" },
  ]

  cancellationPolicies = [
    { value: "flexible", label: "Flexible" },
    { value: "moderate", label: "Moderada" },
    { value: "strict", label: "Estricta" },
  ]

  ngOnInit() {
    this.createForm()
    this.loadConfiguration()
  }

  private createForm(): void {
    this.configForm = this.fb.group({
      // Configuración básica que podría existir en el modelo Configuration
      exchangeRate: [1200, [Validators.required, Validators.min(1)]],
      defaultCurrency: ["ARS", Validators.required],
      taxRate: [21, [Validators.required, Validators.min(0), Validators.max(100)]],
      commissionRate: [15, [Validators.required, Validators.min(0), Validators.max(100)]],
      cleaningFeeDefault: [3000, [Validators.required, Validators.min(0)]],
      serviceFeeDefault: [1000, [Validators.required, Validators.min(0)]],
      checkInTime: ["15:00", Validators.required],
      checkOutTime: ["11:00", Validators.required],
      cancellationPolicy: ["flexible", Validators.required],
      emailNotificationsEnabled: [true],
      smsNotificationsEnabled: [false],
      sessionTimeout: [60, [Validators.required, Validators.min(5)]],
      maxLoginAttempts: [5, [Validators.required, Validators.min(1)]],
    })
  }

  private async loadConfiguration(): Promise<void> {
    this.loading = true
    try {
      const config = await this.configService.getConfiguration().toPromise()
      if (config) {
        this.configForm.patchValue(config)
        this.logger.info("Configuration loaded successfully")
      }
    } catch (error) {
      this.logger.error("Error loading configuration:", error)
    } finally {
      this.loading = false
    }
  }

  async onSave(): Promise<void> {
    if (!this.configForm.valid) {
      this.configForm.markAllAsTouched()
      return
    }

    this.saving = true
    try {
      // Solo usar las propiedades que realmente existen en el modelo Configuration
      const configData = this.configForm.value

      await this.configService.updateConfiguration(configData).toPromise()
      this.logger.info("Configuration saved successfully")
      this.snackBar.open("Configuración guardada exitosamente", "Cerrar", { duration: 3000 })
    } catch (error) {
      this.logger.error("Error saving configuration:", error)
      this.snackBar.open("Error al guardar la configuración", "Cerrar", { duration: 3000 })
    } finally {
      this.saving = false
    }
  }

  get areFormsValid(): boolean {
    return this.configForm.valid
  }

  // Getters para acceso en template
  get companyForm(): FormGroup {
    return this.fb.group({
      exchangeRate: this.configForm.get("exchangeRate"),
      defaultCurrency: this.configForm.get("defaultCurrency"),
      taxRate: this.configForm.get("taxRate"),
      commissionRate: this.configForm.get("commissionRate"),
    })
  }

  get reservationsForm(): FormGroup {
    return this.fb.group({
      checkInTime: this.configForm.get("checkInTime"),
      checkOutTime: this.configForm.get("checkOutTime"),
      cancellationPolicy: this.configForm.get("cancellationPolicy"),
    })
  }

  get paymentsForm(): FormGroup {
    return this.fb.group({
      defaultCurrency: this.configForm.get("defaultCurrency"),
      commissionRate: this.configForm.get("commissionRate"),
      cleaningFeeDefault: this.configForm.get("cleaningFeeDefault"),
      serviceFeeDefault: this.configForm.get("serviceFeeDefault"),
    })
  }

  get notificationsForm(): FormGroup {
    return this.fb.group({
      emailNotificationsEnabled: this.configForm.get("emailNotificationsEnabled"),
      smsNotificationsEnabled: this.configForm.get("smsNotificationsEnabled"),
    })
  }

  get securityForm(): FormGroup {
    return this.fb.group({
      sessionTimeout: this.configForm.get("sessionTimeout"),
      maxLoginAttempts: this.configForm.get("maxLoginAttempts"),
    })
  }
}
