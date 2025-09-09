import { Component, inject } from "@angular/core"
import { CommonModule } from "@angular/common"
import { FormBuilder, type FormGroup, Validators, ReactiveFormsModule } from "@angular/forms"
import { Router, RouterModule } from "@angular/router"
import { MatFormFieldModule } from "@angular/material/form-field"
import { MatInputModule } from "@angular/material/input"
import { MatButtonModule } from "@angular/material/button"
import { MatCardModule } from "@angular/material/card"
import { MatIconModule } from "@angular/material/icon"
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner"
import { AuthService } from "../../../core/services/auth.service"
import type { RegisterCredentials } from "../../../models/user.model"

@Component({
  selector: "app-register",
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: "./register.component.html",
  styleUrls: ["./register.component.scss"],
})
export class RegisterComponent {
  private fb = inject(FormBuilder)
  private authService = inject(AuthService)
  private router = inject(Router)

  registerForm: FormGroup
  loading = false
  errorMessage = ""
  hidePassword = true
  hideConfirmPassword = true

  constructor() {
    this.registerForm = this.fb.group(
      {
        displayName: ["", [Validators.required, Validators.minLength(2)]],
        email: ["", [Validators.required, Validators.email]],
        password: ["", [Validators.required, Validators.minLength(6)]],
        confirmPassword: ["", [Validators.required]],
      },
      { validators: this.passwordMatchValidator },
    )
  }

  private passwordMatchValidator(form: FormGroup) {
    const password = form.get("password")
    const confirmPassword = form.get("confirmPassword")

    if (password && confirmPassword && password.value !== confirmPassword.value) {
      return { passwordMismatch: true }
    }
    return null
  }

  onSubmit(): void {
    if (!this.registerForm.valid) {
      return
    }

    const { displayName, email, password } = this.registerForm.value

    this.loading = true
    this.errorMessage = ""

    const credentials: RegisterCredentials = {
      email,
      password,
      displayName,
    }

    this.authService.signUp(credentials).subscribe({
      next: () => {
        this.router.navigate(["/dashboard"])
      },
      error: (error: any) => {
        console.error("Registration error:", error)
        this.errorMessage = "Error en el registro. Por favor intente nuevamente."
        this.loading = false
      },
    })
  }
}
