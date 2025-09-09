import { Component } from "@angular/core"
import { CommonModule } from "@angular/common"
import { Router, RouterModule } from "@angular/router"
import { MatCardModule } from "@angular/material/card"
import { MatButtonModule } from "@angular/material/button"
import { MatIconModule } from "@angular/material/icon"

@Component({
  selector: "app-login",
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
  ],
  template: `
    <div class="login-container">
      <mat-card class="login-card">
        <mat-card-header>
          <mat-card-title>PropManager</mat-card-title>
          <mat-card-subtitle>Acceso al sistema</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
          <p>Sistema de gestión de propiedades</p>
        </mat-card-content>
        <mat-card-actions>
          <button mat-raised-button color="primary" (click)="goToDashboard()">
            <mat-icon>dashboard</mat-icon>
            Acceder al Dashboard
          </button>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styleUrls: ["./login.component.scss"],
})
export class LoginComponent {
  constructor(private router: Router) {}

  goToDashboard(): void {
    this.router.navigate(["/dashboard"])
  }
}
