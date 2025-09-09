import { Injectable, inject } from "@angular/core"
import { type Observable, of } from "rxjs"
import { catchError } from "rxjs/operators"
import { LoggerService } from "./logger.service"
import type { Reservation } from "../../models/reservation.model"
import type { Property } from "../../models/property.model"

export interface CalendarEvent {
  id: string
  title: string
  startDate: Date
  endDate: Date
  description?: string
  location?: string
  attendees?: string[]
}

export interface CalendarSyncResult {
  success: boolean
  eventsCreated: number
  eventsUpdated: number
  eventsDeleted: number
  errors: string[]
}

@Injectable({
  providedIn: "root",
})
export class GoogleCalendarService {
  private logger = inject(LoggerService)
  private isInitialized = false
  private calendarId = "primary"

  constructor() {
    this.initializeGoogleCalendar()
  }

  private initializeGoogleCalendar(): void {
    this.logger.info("Initializing Google Calendar integration")
    this.isInitialized = true
  }

  syncPropertyCalendar(propertyId: string): Observable<CalendarSyncResult> {
    this.logger.info(`Syncing calendar for property: ${propertyId}`)

    const mockResult: CalendarSyncResult = {
      success: true,
      eventsCreated: 2,
      eventsUpdated: 1,
      eventsDeleted: 0,
      errors: [],
    }

    return of(mockResult).pipe(
      catchError((error) => {
        this.logger.error("Error syncing calendar", error)
        return of({
          success: false,
          eventsCreated: 0,
          eventsUpdated: 0,
          eventsDeleted: 0,
          errors: [error.message || "Unknown error occurred"],
        })
      }),
    )
  }

  createReservationEvent(reservation: Reservation, property: Property): Observable<CalendarEvent> {
    const event: CalendarEvent = {
      id: `reservation-${reservation.id}`,
      title: `Reserva - ${reservation.guestInfo.name}`,
      startDate: new Date(reservation.startDate),
      endDate: new Date(reservation.endDate),
      description: `Reserva para ${reservation.guestInfo.name} en ${property.title}`,
      location: `${property.location.address}, ${property.location.city}`,
      // v2.4 - Corrección: manejo seguro de email undefined
      attendees: reservation.guestInfo.email ? [reservation.guestInfo.email] : [],
    }

    this.logger.info(`Creating calendar event for reservation: ${reservation.id}`)
    return of(event)
  }

  updateReservationEvent(reservationId: string, updates: Partial<CalendarEvent>): Observable<CalendarEvent> {
    this.logger.info(`Updating calendar event for reservation: ${reservationId}`)

    const updatedEvent: CalendarEvent = {
      id: `reservation-${reservationId}`,
      title: updates.title || "Updated Reservation",
      startDate: updates.startDate || new Date(),
      endDate: updates.endDate || new Date(),
      description: updates.description,
      location: updates.location,
      attendees: updates.attendees,
    }

    return of(updatedEvent)
  }

  deleteReservationEvent(reservationId: string): Observable<boolean> {
    this.logger.info(`Deleting calendar event for reservation: ${reservationId}`)
    return of(true)
  }

  getCalendarEvents(startDate: Date, endDate: Date): Observable<CalendarEvent[]> {
    this.logger.info(`Fetching calendar events from ${startDate} to ${endDate}`)
    return of([])
  }

  exportCalendar(propertyId: string, format: "ics" | "csv" = "ics"): Observable<Blob> {
    this.logger.info(`Exporting calendar for property: ${propertyId} in ${format} format`)

    const content = format === "ics" ? this.generateICSContent() : this.generateCSVContent()
    const mimeType = format === "ics" ? "text/calendar" : "text/csv"
    const blob = new Blob([content], { type: mimeType })

    return of(blob)
  }

  private generateICSContent(): string {
    return `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Property Manager//Calendar//EN
BEGIN:VEVENT
UID:sample-event@propmanager.com
DTSTART:20240101T120000Z
DTEND:20240101T140000Z
SUMMARY:Sample Reservation
DESCRIPTION:Sample reservation event
END:VEVENT
END:VCALENDAR`
  }

  private generateCSVContent(): string {
    return "Date,Event,Description\n2024-01-01,Sample Reservation,Sample reservation event"
  }

  isCalendarConnected(): boolean {
    return this.isInitialized
  }

  connectCalendar(): Observable<boolean> {
    this.logger.info("Connecting to Google Calendar")
    this.isInitialized = true
    return of(true)
  }

  disconnectCalendar(): Observable<boolean> {
    this.logger.info("Disconnecting from Google Calendar")
    this.isInitialized = false
    return of(true)
  }
}
