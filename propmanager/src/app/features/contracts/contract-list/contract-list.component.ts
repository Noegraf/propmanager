import { Component, type OnInit } from "@angular/core"
import { CommonModule } from "@angular/common"
import { RouterModule } from "@angular/router"
import { MatCardModule } from "@angular/material/card"
import { MatButtonModule } from "@angular/material/button"
import { MatIconModule } from "@angular/material/icon"

@Component({
  selector: "app-contract-list",
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatButtonModule, MatIconModule],
  template: `
    <div class="contracts-container">
      <div class="header">
        <h1>Contratos</h1>
        <button mat-raised-button color="primary" routerLink="/contratos/nuevo">
          <mat-icon>add</mat-icon>
          Nuevo Contrato
        </button>
      </div>
      
      <div class="contracts-grid">
        <mat-card *ngFor="let contract of contracts" class="contract-card">
          <mat-card-header>
            <mat-card-title>{{ contract.title }}</mat-card-title>
            <mat-card-subtitle>{{ contract.property }}</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <p>Cliente: {{ contract.client }}</p>
            <p>Estado: {{ contract.status }}</p>
          </mat-card-content>
          <mat-card-actions>
            <button mat-button [routerLink]="['/contratos', contract.id]">Ver</button>
            <button mat-button>Editar</button>
          </mat-card-actions>
        </mat-card>
      </div>
    </div>
  `,
  styles: [
    `
    .contracts-container {
      padding: 24px;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }
    .contracts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 16px;
    }
  `,
  ],
})
export class ContractListComponent implements OnInit {
  contracts = [
    { id: 1, title: "Contrato Casa del Mar", property: "Casa del Mar", client: "Juan Pérez", status: "Activo" },
    { id: 2, title: "Contrato Depto Centro", property: "Depto Centro", client: "María García", status: "Firmado" },
  ]

  ngOnInit() {}
}
