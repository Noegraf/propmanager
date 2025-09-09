import { Component, type OnInit, computed, signal, inject } from "@angular/core"
import { CommonModule } from "@angular/common"
import { FormBuilder, type FormGroup, Validators, ReactiveFormsModule } from "@angular/forms"
import { Router, ActivatedRoute } from "@angular/router"

import { MatCardModule } from "@angular/material/card"
import { MatFormFieldModule } from "@angular/material/form-field"
import { MatInputModule } from "@angular/material/input"
import { MatSelectModule } from "@angular/material/select"
import { MatButtonModule } from "@angular/material/button"
import { MatIconModule } from "@angular/material/icon"
import { MatDatepickerModule } from "@angular/material/datepicker"
import { MatNativeDateModule } from "@angular/material/core"
import { MatCheckboxModule } from "@angular/material/checkbox"
import { MatSnackBar } from "@angular/material/snack-bar"

import { TaskService } from "../../../core/services/task.service"
import { PropertyService } from "../../../core/services/property.service"
import { ReservationService } from "../../../core/services/reservation.service"
import { LoggerService } from "../../../core/services/logger.service"

import type { Task, TaskStatus, TaskPriority, CreateTaskRequest, TaskChecklistItem } from "../../../models/task.model"
import type { Property } from "../../../models/property.model"
import type { Reservation } from "../../../models/reservation.model"

@Component({
  selector: "app-task-form",
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatCheckboxModule,
  ],
  templateUrl: "./task-form.component.html",
  styleUrl: "./task-form.component.scss",
})
export class TaskFormComponent implements OnInit {
  private fb = inject(FormBuilder)
  private router = inject(Router)
  private route = inject(ActivatedRoute)
  private taskService = inject(TaskService)
  private propertyService = inject(PropertyService)
  private reservationService = inject(ReservationService)
  private logger = inject(LoggerService)
  private snackBar = inject(MatSnackBar)

  // Signals
  private properties = signal<Property[]>([])
  private reservations = signal<Reservation[]>([])
  checklist = signal<TaskChecklistItem[]>([])
  taskId = signal<string | null>(null)
  currentTask = signal<Task | null>(null)
  loading = signal(false)
  isEditMode = computed(() => !!this.taskId())

  // Form
  taskForm: FormGroup = this.fb.group({
    title: ["", [Validators.required, Validators.minLength(3)]],
    description: [""],
    propertyId: ["", Validators.required],
    reservationId: [""],
    assignedTo: [""],
    status: ["pendiente" as TaskStatus, Validators.required],
    priority: ["media" as TaskPriority, Validators.required],
    dueDate: [new Date(), Validators.required],
    estimatedDuration: [60],
    notes: [""],
  })

  // Options
  taskTypes = [
    { value: "limpieza", label: "Limpieza" },
    { value: "mantenimiento", label: "Mantenimiento" },
    { value: "checkin", label: "Check-in" },
    { value: "checkout", label: "Check-out" },
    { value: "inspeccion", label: "Inspección" },
  ]

  taskPriorities = [
    { value: "baja", label: "Baja" },
    { value: "media", label: "Media" },
    { value: "alta", label: "Alta" },
    { value: "urgente", label: "Urgente" },
  ]

  statusOptions: { value: TaskStatus; label: string }[] = [
    { value: "pendiente", label: "Pendiente" },
    { value: "en_progreso", label: "En Progreso" },
    { value: "completada", label: "Completada" },
    { value: "cancelada", label: "Cancelada" },
  ]

  ngOnInit() {
    this.loadData()
    this.checkEditMode()
  }

  private loadData() {
    // Load properties
    this.propertyService.getProperties().subscribe({
      next: (properties) => {
        this.properties.set(properties)
      },
      error: (error) => {
        this.logger.error("Error loading properties:", error)
      },
    })

    // Load reservations
    this.reservationService.getReservations().subscribe({
      next: (reservations) => {
        this.reservations.set(reservations)
      },
      error: (error) => {
        this.logger.error("Error loading reservations:", error)
      },
    })
  }

  private checkEditMode() {
    const id = this.route.snapshot.paramMap.get("id")
    if (id) {
      this.taskId.set(id)
      this.loadTask(id)
    }
  }

  private loadTask(id: string) {
    this.loading.set(true)
    this.taskService.getTaskById(id).subscribe({
      next: (task) => {
        if (task) {
          this.currentTask.set(task)
          this.populateForm(task)
        }
        this.loading.set(false)
      },
      error: (error) => {
        this.logger.error("Error loading task:", error)
        this.loading.set(false)
      },
    })
  }

  private populateForm(task: Task) {
    this.taskForm.patchValue({
      title: task.title,
      description: task.description,
      propertyId: task.propertyId,
      reservationId: task.reservationId,
      assignedTo: task.assignedTo,
      status: task.status,
      priority: task.priority,
      dueDate: new Date(task.dueDate),
      estimatedDuration: task.estimatedDuration,
      notes: task.notes,
    })

    if (task.checklist) {
      this.checklist.set([...task.checklist])
    }
  }

  addChecklistItem(): void {
    const newItem: TaskChecklistItem = {
      id: Date.now().toString(),
      description: "",
      completed: false,
    }
    this.checklist.update((items) => [...items, newItem])
  }

  removeChecklistItem(index: number): void {
    this.checklist.update((items) => items.filter((_, i) => i !== index))
  }

  updateChecklistItem(index: number, description: string): void {
    this.checklist.update((items) => items.map((item, i) => (i === index ? { ...item, description } : item)))
  }

  getInputValue(event: Event): string {
    const target = event.target as HTMLInputElement
    return target?.value || ""
  }

  onSubmit() {
    if (this.taskForm.valid) {
      this.loading.set(true)
      const formValue = this.taskForm.value

      if (this.isEditMode()) {
        this.updateTask(formValue)
      } else {
        this.createTask(formValue)
      }
    } else {
      this.markFormGroupTouched()
    }
  }

  private createTask(formValue: any) {
    const taskData: CreateTaskRequest = {
      ...formValue,
      type: "limpieza",
      dueDate: formValue.dueDate,
      checklist: this.checklist().length > 0 ? this.checklist() : undefined,
    }

    this.taskService.createTask(taskData).subscribe({
      next: (taskId) => {
        this.loading.set(false)
        this.snackBar.open("Tarea creada exitosamente", "Cerrar", { duration: 3000 })
        this.router.navigate(["/tasks", taskId])
      },
      error: (error) => {
        this.loading.set(false)
        this.logger.error("Error creating task:", error)
        this.snackBar.open("Error al crear la tarea", "Cerrar", { duration: 3000 })
      },
    })
  }

  private updateTask(formValue: any) {
    const taskId = this.taskId()
    if (!taskId) return

    const updateData = {
      ...formValue,
      checklist: this.checklist().length > 0 ? this.checklist() : undefined,
      updatedAt: new Date(),
    }

    this.taskService.updateTask(taskId, updateData).subscribe({
      next: () => {
        this.loading.set(false)
        this.snackBar.open("Tarea actualizada exitosamente", "Cerrar", { duration: 3000 })
        this.router.navigate(["/tasks", taskId])
      },
      error: (error) => {
        this.loading.set(false)
        this.logger.error("Error updating task:", error)
        this.snackBar.open("Error al actualizar la tarea", "Cerrar", { duration: 3000 })
      },
    })
  }

  onCancel() {
    this.router.navigate(["/tasks"])
  }

  private markFormGroupTouched() {
    Object.keys(this.taskForm.controls).forEach((key) => {
      const control = this.taskForm.get(key)
      control?.markAsTouched()
    })
  }

  // Getters for template
  get propertiesList() {
    return this.properties()
  }

  get reservationsList() {
    return this.reservations()
  }

  get formTitle() {
    return this.isEditMode() ? "Editar Tarea" : "Nueva Tarea"
  }

  get submitButtonText() {
    return this.isEditMode() ? "Actualizar" : "Crear"
  }
}
