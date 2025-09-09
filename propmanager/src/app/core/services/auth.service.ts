import { Injectable, inject } from "@angular/core"
import { type Observable, BehaviorSubject, of } from "rxjs"
import { delay } from "rxjs/operators"
import type { User, LoginCredentials, RegisterCredentials } from "../../models/user.model"
import { LoggerService } from "./logger.service"

@Injectable({
  providedIn: "root",
})
export class AuthService {
  private logger = inject(LoggerService)
  private currentUserSubject = new BehaviorSubject<User | null>(null)
  public currentUser$ = this.currentUserSubject.asObservable()

  constructor() {
    // Mock user for development
    const mockUser: User = {
      id: "mock-user-1",
      email: "admin@propmanager.com",
      firstName: "Admin",
      lastName: "User",
      displayName: "Administrador",
      role: "admin",
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    this.currentUserSubject.next(mockUser)
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value
  }

  login(credentials: LoginCredentials): Observable<User> {
    this.logger.info("Attempting login", { email: credentials.email })

    const mockUser: User = {
      id: "user-" + Date.now(),
      email: credentials.email,
      firstName: credentials.email.split("@")[0],
      lastName: "User",
      displayName: credentials.email.split("@")[0],
      role: "user",
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    this.currentUserSubject.next(mockUser)
    return of(mockUser).pipe(delay(1000))
  }

  signUp(credentials: RegisterCredentials): Observable<User> {
    this.logger.info("Attempting signup", { email: credentials.email })

    const newUser: User = {
      id: "user-" + Date.now(),
      email: credentials.email,
      firstName: credentials.displayName.split(" ")[0] || credentials.displayName,
      lastName: credentials.displayName.split(" ")[1] || "",
      displayName: credentials.displayName,
      role: "user",
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    this.currentUserSubject.next(newUser)
    return of(newUser).pipe(delay(1000))
  }

  resetPassword(email: string): Observable<void> {
    this.logger.info("Password reset requested", { email })
    return of(void 0).pipe(delay(1000))
  }

  logout(): Observable<void> {
    this.currentUserSubject.next(null)
    return of(void 0)
  }

  isAuthenticated(): boolean {
    return this.currentUserSubject.value !== null
  }
}
