import { Component, inject, type OnInit } from "@angular/core"
import { CommonModule } from "@angular/common"
import { MatIconModule } from "@angular/material/icon"
import { MatButtonModule } from "@angular/material/button"
import { MatBadgeModule } from "@angular/material/badge"
import { MatMenuModule } from "@angular/material/menu"
import { LoggerService, type LogEntry } from "../../../core/services/logger.service"
import { environment } from "../../../../environments/environment"

@Component({
  selector: "app-debug-panel",
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule, MatBadgeModule, MatMenuModule],
  templateUrl: "./debug-panel.component.html",
  styleUrls: ["./debug-panel.component.scss"],
})
export class DebugPanelComponent implements OnInit {
  private logger = inject(LoggerService)

  logs: LogEntry[] = []
  isVisible = !environment.production
  isExpanded = false
  selectedLevel: LogEntry["level"] | "all" = "all"

  ngOnInit(): void {
    if (this.isVisible) {
      this.logger.logs$.subscribe((logs) => {
        this.logs = logs
      })
    }
  }

  togglePanel(): void {
    this.isExpanded = !this.isExpanded
  }

  clearLogs(): void {
    this.logger.clearLogs()
  }

  exportLogs(): void {
    const dataStr = this.logger.exportLogs()
    const dataBlob = new Blob([dataStr], { type: "application/json" })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement("a")
    link.href = url
    link.download = `propmanager-logs-${new Date().toISOString().split("T")[0]}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  filterLogs(level: LogEntry["level"] | "all"): void {
    this.selectedLevel = level
  }

  getFilteredLogs(): LogEntry[] {
    if (this.selectedLevel === "all") {
      return this.logs
    }
    return this.logs.filter((log) => log.level === this.selectedLevel)
  }

  getLogCount(level: LogEntry["level"]): number {
    return this.logs.filter((log) => log.level === level).length
  }

  getLogLevelClass(level: LogEntry["level"]): string {
    const classes = {
      debug: "log-debug",
      info: "log-info",
      warn: "log-warn",
      error: "log-error",
    }
    return classes[level]
  }

  formatTimestamp(timestamp: Date): string {
    return new Date(timestamp).toLocaleTimeString()
  }

  formatData(data: any): string {
    if (!data) return ""
    try {
      return JSON.stringify(data, null, 2)
    } catch {
      return String(data)
    }
  }

  trackByLogId(index: number, log: LogEntry): string {
    return `${log.timestamp.getTime()}-${index}`
  }
}
