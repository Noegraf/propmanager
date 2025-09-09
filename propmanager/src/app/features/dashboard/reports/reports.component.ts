import { Component } from "@angular/core"
import { CommonModule } from "@angular/common"
import { MatCardModule } from "@angular/material/card"
import { MatButtonModule } from "@angular/material/button"
import { MatIconModule } from "@angular/material/icon"

@Component({
  selector: "app-reports",
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule],
  template: `
    <div class="reports-container">
      <h1>Reportes</h1>
      <mat-card>
        <mat-card-header>
          <mat-card-title>Reportes del Sistema</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <p>Esta sección estará disponible próximamente.</p>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [
    `
    .reports-container {
      padding: 20px;
    }
    h1 {
      margin-bottom: 20px;
    }
  `,
  ],
})
export class ReportsComponent {}
