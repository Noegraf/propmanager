import { Component, inject } from "@angular/core"
import { CommonModule } from "@angular/common"
import { FormBuilder, type FormGroup, Validators, ReactiveFormsModule } from "@angular/forms"
import { RouterModule } from "@angular/router"
import { MatCardModule } from "@angular/material/card"
import { MatFormFieldModule } from "@angular/material/form-field"
import { MatInputModule } from "@angular/material/input"
import { MatButtonModule } from "@angular/material/button"
import { MatIconModule } from "@angular/material/icon"
import { AuthService } from "../../../core/services/auth.service"

@Component({
  selector: "app-forgot-password",
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: "./forgot-password.component.html",
  styleUrls: ["./forgot-password.component.scss"],
})
export class ForgotPasswordComponent {
  private fb = inject(FormBuilder)
  private authService = inject(AuthService)

  forgotPasswordForm: FormGroup
  loading = false
  errorMessage = ""
  emailSent = false

  constructor() {
    this.forgotPasswordForm = this.fb.group({
      email: ["", [Validators.required, Validators.email]],
    })
  }

  onSubmit(): void {
    if (this.forgotPasswordForm.valid) {
      this.loading = true
      this.errorMessage = ""

      const email = this.forgotPasswordForm.value.email

      this.authService.resetPassword(email).subscribe({
        next: () => {
          this.loading = false
          this.emailSent = true
        },
        error: (error: any) => {
          this.loading = false
          this.errorMessage = this.getErrorMessage(error.code)
        },
      })
    }
  }

  private getErrorMessage(errorCode: string): string {
    switch (errorCode) {
      case "auth/user-not-found":
        return "No account found with this email address."
      case "auth/invalid-email":
        return "Invalid email address."
      default:
        return "An error occurred. Please try again."
    }
  }
}
