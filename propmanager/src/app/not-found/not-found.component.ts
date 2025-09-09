import { Component } from "@angular/core"
import { CommonModule } from "@angular/common"
import { RouterModule } from "@angular/router"
import { MatButtonModule } from "@angular/material/button"
import { MatIconModule } from "@angular/material/icon"
import { MatCardModule } from "@angular/material/card"

@Component({
  selector: "app-not-found",
  standalone: true,
  imports: [CommonModule, RouterModule, MatButtonModule, MatIconModule, MatCardModule],
  template: `
    <div class="not-found-container">
      <div class="not-found-content">
        <mat-card class="error-card">
          <mat-card-content>
            <div class="error-icon">
              <mat-icon>error_outline</mat-icon>
            </div>
            <h1>404</h1>
            <h2>Página no encontrada</h2>
            <p>Lo sentimos, la página que buscas no existe o ha sido movida.</p>
            <div class="actions">
              <button mat-raised-button color="primary" routerLink="/dashboard">
                <mat-icon>home</mat-icon>
                Ir al Dashboard
              </button>
              <button mat-button (click)="goBack()">
                <mat-icon>arrow_back</mat-icon>
                Volver
              </button>
            </div>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [
    `
    .not-found-container {
      min-height: 100vh;
      background: linear-gradient(135deg, #ffffffff 0%, #333 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }

    .not-found-content {
      width: 100%;
      max-width: 500px;
    }

    .error-card {
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(20px);
      border-radius: 20px;
      border: 1px solid rgba(255, 255, 255, 0.2);
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
      text-align: center;
      padding: 40px 20px;
    }

    .error-icon {
      margin-bottom: 20px;
      
      mat-icon {
        font-size: 80px;
        width: 80px;
        height: 80px;
        color: #ff6b6b;
      }
    }

    h1 {
      font-size: 4rem;
      font-weight: 700;
      color: #333;
      margin: 0;
      background: linear-gradient(135deg, #667eea, #764ba2);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    h2 {
      font-size: 1.5rem;
      font-weight: 600;
      color: #333;
      margin: 20px 0 10px 0;
    }

    p {
      color: #666;
      font-size: 1rem;
      margin-bottom: 30px;
      line-height: 1.6;
    }

    .actions {
      display: flex;
      gap: 16px;
      justify-content: center;
      flex-wrap: wrap;

      button {
        min-width: 140px;
        height: 44px;
        border-radius: 22px;
        font-weight: 500;

        &.mat-mdc-raised-button {
          background: linear-gradient(135deg, #667eea, #764ba2);
          color: white;
          box-shadow: 0 4px 15px rgba(103, 126, 234, 0.4);

          &:hover {
            box-shadow: 0 6px 20px rgba(103, 126, 234, 0.6);
            transform: translateY(-2px);
          }
        }

        &.mat-mdc-button {
          color: #667eea;
          border: 1px solid rgba(103, 126, 234, 0.3);

          &:hover {
            background: rgba(103, 126, 234, 0.1);
          }
        }

        mat-icon {
          margin-right: 8px;
        }
      }
    }

    @media (max-width: 600px) {
      .error-card {
        padding: 30px 15px;
      }

      h1 {
        font-size: 3rem;
      }

      .actions {
        flex-direction: column;
        align-items: center;

        button {
          width: 100%;
          max-width: 200px;
        }
      }
    }
  `,
  ],
})
export class NotFoundComponent {
  goBack(): void {
    window.history.back()
  }
}
