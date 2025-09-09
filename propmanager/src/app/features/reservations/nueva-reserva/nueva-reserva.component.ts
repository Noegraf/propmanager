import { Component, type OnInit, inject, signal, computed } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormBuilder, ReactiveFormsModule, Validators, type FormGroup } from "@angular/forms";
import { Router } from "@angular/router";
import { MatCardModule } from "@angular/material/card";
import { MatButtonModule } from "@angular/material/button";
import { MatIconModule } from "@angular/material/icon";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { MatSelectModule } from "@angular/material/select";
import { MatDatepickerModule } from "@angular/material/datepicker";
import { MatNativeDateModule } from "@angular/material/core";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { MatProgressBarModule } from "@angular/material/progress-bar";
import { MatCheckboxModule } from "@angular/material/checkbox";
import { MatSnackBar } from "@angular/material/snack-bar";

import { ReservationService } from "../../../core/services/reservation.service";
import { PropertyService } from "../../../core/services/property.service";
import { PricingService } from "../../../core/services/pricing.service";
import { LoggerService } from "../../../core/services/logger.service";
import type { Property } from "../../../models/property.model";
import type { CreateReservationRequest, PricingDetails } from "../../../models/reservation.model";
import type { Payment, PaymentMethod, PaymentConcept } from "../../../models/payment.model";
import type { Task, TaskStatus } from "../../../models/task.model";

interface PaymentMethodOption {
  value: PaymentMethod;
  label: string;
  icon: string;
}

interface PaymentConceptOption {
  value: PaymentConcept;
  label: string;
}

@Component({
  selector: "app-nueva-reserva",
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatProgressSpinnerModule,
    MatProgressBarModule,
    MatCheckboxModule,
  ],
  templateUrl: "./nueva-reserva.component.html",
  styleUrls: ["./nueva-reserva.component.scss"],
})
export class NuevaReservaComponent implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private reservationService = inject(ReservationService);
  private propertyService = inject(PropertyService);
  private pricingService = inject(PricingService);
  private logger = inject(LoggerService);
  private snackBar = inject(MatSnackBar);

  // Signals
  properties = signal<Property[]>([]);
  selectedProperty = signal<Property | null>(null);
  pricing = signal<PricingDetails | null>(null);
  payments = signal<Payment[]>([]);
  reservationTasks = signal<Task[]>([]);
  loading = signal(false);
  loadingPricing = signal(false);

  // Booleans inicializados
  saving: boolean = false;
  isEditMode: boolean = false;

  minDate = new Date();
  maxDate = new Date(new Date().setFullYear(new Date().getFullYear() + 2));

  paymentMethods: PaymentMethodOption[] = [
    { value: "efectivo", label: "Efectivo", icon: "payments" },
    { value: "transferencia", label: "Transferencia", icon: "account_balance" },
    { value: "tarjeta", label: "Tarjeta", icon: "credit_card" },
    { value: "cheque", label: "Cheque", icon: "payment" },
  ];

  paymentConcepts: PaymentConceptOption[] = [
    { value: "sena", label: "Seña" },
    { value: "pago_total", label: "Pago Total" },
    { value: "pago_parcial", label: "Pago Parcial" },
  ];

  reservationForm: FormGroup;
  paymentForm: FormGroup;

  nights = computed(() => {
    const startDate = this.reservationForm.get("startDate")?.value;
    const endDate = this.reservationForm.get("endDate")?.value;
    if (!startDate || !endDate) return 0;
    const diffTime = Math.abs(new Date(endDate).getTime() - new Date(startDate).getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  });

  calculatedTotal = computed(() => this.pricing()?.totalAmount ?? 0);
  totalPaid = computed(() => this.payments().reduce((sum, p) => sum + (p.paidAmount ?? 0), 0));
  finalTotal = computed(() => this.calculatedTotal());
  paymentPercentage = computed(() => (this.finalTotal() > 0 ? (this.totalPaid() / this.finalTotal()) * 100 : 0));
  remainingAmount = computed(() => this.finalTotal() - this.totalPaid());
  completedTasks = computed(() => this.reservationTasks().filter(t => t.status === "completada").length);
  taskProgress = computed(() => {
    const total = this.reservationTasks().length;
    const completed = this.completedTasks();
    return total > 0 ? (completed / total) * 100 : 0;
  });

  constructor() {
    this.reservationForm = this.fb.group({
      propertyId: ["", Validators.required],
      guestName: ["", [Validators.required, Validators.minLength(2)]],
      guestEmail: ["", Validators.email],
      guestPhone: ["", [Validators.required, Validators.pattern(/^\+?[0-9\s\-()]+$/)]],
      guestDocument: [""],
      startDate: ["", Validators.required],
      endDate: ["", Validators.required],
      numberOfGuests: [1, [Validators.required, Validators.min(1)]],
      specialRequests: [""],
      notes: [""],
    });

    this.paymentForm = this.fb.group({
      amount: [0, [Validators.required, Validators.min(1)]],
      method: ["", Validators.required],
      concept: ["", Validators.required],
      notes: [""],
    });
  }

  ngOnInit(): void {
    this.loadProperties();
    this.setupFormSubscriptions();
  }

  private loadProperties(): void {
    this.loading.set(true);
    this.propertyService.getProperties().subscribe({
      next: (properties) => {
        this.properties.set(properties);
        this.loading.set(false);
      },
      error: (error) => {
        this.logger.error("Error loading properties", error);
        this.loading.set(false);
        this.snackBar.open("Error cargando propiedades", "Cerrar", { duration: 3000 });
      },
    });
  }

  private setupFormSubscriptions(): void {
    this.reservationForm.get("propertyId")?.valueChanges.subscribe(() => this.onPropertyChange());
    ["startDate", "endDate", "numberOfGuests"].forEach(field =>
      this.reservationForm.get(field)?.valueChanges.subscribe(() => this.calculatePricing())
    );
  }

  onPropertyChange(): void {
    const propertyId = this.reservationForm.get("propertyId")?.value ?? "";
    const property = this.properties().find(p => p.id === propertyId) ?? null;
    this.selectedProperty.set(property);
    this.calculatePricing();
  }

  getMinEndDate(): Date {
    const startDate = this.reservationForm.get("startDate")?.value;
    if (!startDate) return this.minDate;
    const minEndDate = new Date(startDate);
    minEndDate.setDate(minEndDate.getDate() + 1);
    return minEndDate;
  }

  getPaymentMethodLabel(method: PaymentMethod): string {
    const found = this.paymentMethods.find(m => m.value === method);
    return found ? found.label : method;
  }

  getPaymentConceptLabel(concept: PaymentConcept): string {
    const found = this.paymentConcepts.find(c => c.value === concept);
    return found ? found.label : concept;
  }

  getPaymentConceptColor(concept: PaymentConcept): string {
    switch (concept) {
      case 'sena': return 'text-blue-600';
      case 'pago_total': return 'text-green-600';
      case 'pago_parcial': return 'text-yellow-600';
      default: return '';
    }
  }

  private async calculatePricing(): Promise<void> {
    const propertyId = this.reservationForm.get("propertyId")?.value ?? "";
    const startDate = this.reservationForm.get("startDate")?.value;
    const endDate = this.reservationForm.get("endDate")?.value;
    const guests = this.reservationForm.get("numberOfGuests")?.value ?? 1;

    if (!propertyId || !startDate || !endDate) {
      this.pricing.set(null);
      return;
    }

    this.loadingPricing.set(true);

    try {
      const pricingData = await this.pricingService.calculateReservationPricing({
        propertyId,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        guests,
      });

      this.pricing.set(pricingData);
    } catch (error) {
      this.logger.error("Error calculating pricing", error);
    } finally {
      this.loadingPricing.set(false);
    }
  }

  addPayment(): void {
    if (!this.paymentForm.valid) return;

    const paymentData: Payment = {
      id: Date.now().toString(),
      reservationId: "",
      propertyId: this.reservationForm.get("propertyId")?.value ?? "",
      amount: this.paymentForm.get("amount")?.value ?? 0,
      paidAmount: this.paymentForm.get("amount")?.value ?? 0,
      remainingAmount: 0,
      method: this.paymentForm.get("method")?.value ?? "efectivo",
      concept: this.paymentForm.get("concept")?.value ?? "sena",
      status: "pagado",
      type: "payment",
      dueDate: new Date(),
      description: this.paymentForm.get("notes")?.value ?? "",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.payments.update(payments => [...payments, paymentData]);
    this.paymentForm.reset();
    this.snackBar.open("Pago agregado", "Cerrar", { duration: 2000 });
  }

  removePayment(paymentId: string): void {
    this.payments.update(payments => payments.filter(p => p.id !== paymentId));
  }

  addTask(): void {
    const newTask: Task = {
      id: Date.now().toString(),
      title: "Nueva tarea",
      description: "",
      type: "limpieza",
      status: "pendiente",
      priority: "media",
      propertyId: this.reservationForm.get("propertyId")?.value ?? "",
      dueDate: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.reservationTasks.update(tasks => [...tasks, newTask]);
  }

  removeTask(taskId: string): void {
    this.reservationTasks.update(tasks => tasks.filter(t => t.id !== taskId));
  }

  toggleTask(task: Task): void {
    const newStatus: TaskStatus = task.status === "completada" ? "pendiente" : "completada";
    this.reservationTasks.update(tasks => tasks.map(t => t.id === task.id ? { ...t, status: newStatus } : t));
  }

  updateTaskTitle(taskId: string, event: Event): void {
    const target = event.target as HTMLInputElement;
    const newTitle = target.value;
    this.reservationTasks.update(tasks => tasks.map(t => t.id === taskId ? { ...t, title: newTitle } : t));
  }

  trackByTaskId(index: number, task: Task): string {
    return task.id ?? index.toString();
  }

  isFormValid(): boolean {
    const hasProperty = !!this.reservationForm.get('propertyId')?.value;
    const hasDates = !!this.reservationForm.get('startDate')?.value && !!this.reservationForm.get('endDate')?.value;
    const hasGuests = !!this.reservationForm.get('numberOfGuests')?.valid;
    const hasGuestInfo = !!this.reservationForm.get('guestName')?.valid && !!this.reservationForm.get('guestEmail')?.valid;

    return !!this.reservationForm.valid && hasProperty && hasDates && hasGuests && hasGuestInfo;
  }

  async onSubmit(): Promise<void> {
    if (!this.isFormValid()) {
      this.snackBar.open("Por favor complete todos los campos requeridos", "Cerrar", { duration: 3000 });
      return;
    }

    this.saving = true;

    try {
      const formValue = this.reservationForm.value;
      const pricingData = this.pricing();
      if (!pricingData) throw new Error("No se pudo calcular el precio");

      const reservationData: CreateReservationRequest = {
        propertyId: formValue.propertyId ?? "",
        guestInfo: {
          name: formValue.guestName ?? "",
          email: formValue.guestEmail ?? "",
          phone: formValue.guestPhone ?? "",
          document: formValue.guestDocument ?? "",
        },
        startDate: new Date(formValue.startDate),
        endDate: new Date(formValue.endDate),
        guests: formValue.numberOfGuests ?? 1,
        status: "pendiente",
        paymentStatus: this.payments().length > 0 ? "parcial" : "pendiente",
        pricing: pricingData,
        notes: formValue.notes ?? "",
        specialRequests: formValue.specialRequests ?? "",
        source: "manual",
      };

      const reservationId = await this.reservationService.createReservation(reservationData).toPromise();

      this.snackBar.open("Reserva creada exitosamente", "Cerrar", { duration: 3000 });
      this.router.navigate(["/reservas", reservationId]);
    } catch (error) {
      this.logger.error("Error creating reservation", error);
      this.snackBar.open("Error al crear la reserva", "Cerrar", { duration: 3000 });
    } finally {
      this.saving = false;
    }
  }

  onCancel(): void {
    this.router.navigate(["/reservas"]);
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" }).format(amount);
  }

  navigateToProperties(): void {
    this.router.navigate(["/propiedades"]);
  }

  navigateToReservations(): void {
    this.router.navigate(["/reservas"]);
  }

  navigateToAvailability(): void {
    this.router.navigate(["/disponibilidad"]);
  }
}
