import { Component, inject, type OnInit } from "@angular/core"
import { CommonModule } from "@angular/common"
import { RouterOutlet } from "@angular/router"
import { DataSyncService } from "./core/services/data-sync.service"
import { LoggerService } from "./core/services/logger.service"

@Component({
  selector: "app-root",
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  templateUrl: "./app.html",
  styleUrl: "./app.scss",
})
export class AppComponent implements OnInit {
  private dataSyncService = inject(DataSyncService)
  private logger = inject(LoggerService)

  title = "PropManager"

  ngOnInit() {
    this.logger.info("Application initialized")
    this.dataSyncService.syncData().subscribe({
      next: () => {
        this.logger.info("Initial data sync completed")
      },
      error: (error) => {
        this.logger.error("Error during initial sync:", error)
      },
    })
  }
}
