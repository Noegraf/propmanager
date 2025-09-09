import { Injectable } from "@angular/core"
import { BehaviorSubject } from "rxjs"

export interface LogEntry {
  id: string
  timestamp: Date
  level: "debug" | "info" | "warn" | "error"
  message: string
  data?: any
  component?: string
}

@Injectable({
  providedIn: "root",
})
export class LoggerService {
  private logs: LogEntry[] = []
  private logsSubject = new BehaviorSubject<LogEntry[]>([])
  private maxLogs = 1000

  logs$ = this.logsSubject.asObservable()

  debug(message: string, data?: any, component?: string): void {
    this.addLog("debug", message, data, component)
    console.debug(`[DEBUG] ${message}`, data)
  }

  info(message: string, data?: any, component?: string): void {
    this.addLog("info", message, data, component)
    console.info(`[INFO] ${message}`, data)
  }

  warn(message: string, data?: any, component?: string): void {
    this.addLog("warn", message, data, component)
    console.warn(`[WARN] ${message}`, data)
  }

  error(message: string, error?: any, component?: string): void {
    this.addLog("error", message, error, component)
    console.error(`[ERROR] ${message}`, error)
  }

  private addLog(level: LogEntry["level"], message: string, data?: any, component?: string): void {
    const logEntry: LogEntry = {
      id: this.generateId(),
      timestamp: new Date(),
      level,
      message,
      data,
      component,
    }

    this.logs.unshift(logEntry)

    // Mantener solo los últimos logs
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(0, this.maxLogs)
    }

    this.logsSubject.next([...this.logs])
  }

  clearLogs(): void {
    this.logs = []
    this.logsSubject.next([])
  }

  exportLogs(): string {
    return JSON.stringify(this.logs, null, 2)
  }

  getLogsByLevel(level: LogEntry["level"]): LogEntry[] {
    return this.logs.filter((log) => log.level === level)
  }

  getLogsByComponent(component: string): LogEntry[] {
    return this.logs.filter((log) => log.component === component)
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2)
  }
}
