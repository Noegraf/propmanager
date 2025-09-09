import { TestBed } from "@angular/core/testing"
import { Router } from "@angular/router"
import { authGuard } from "./auth-guard"
import { AuthService } from "../services/auth.service"
import type { User } from "../../models/user.model"

describe("authGuard", () => {
  let authService: jasmine.SpyObj<AuthService>
  let router: jasmine.SpyObj<Router>

  beforeEach(() => {
    const authSpy = jasmine.createSpyObj("AuthService", ["getCurrentUser"])
    const routerSpy = jasmine.createSpyObj("Router", ["navigate"])

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: authSpy },
        { provide: Router, useValue: routerSpy },
      ],
    })

    authService = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>
    router = TestBed.inject(Router) as jasmine.SpyObj<Router>
  })

  it("should allow access when user is authenticated", () => {
    const mockUser: User = {
      id: "test-id",
      email: "test@example.com",
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    authService.getCurrentUser.and.returnValue(mockUser)

    const result = TestBed.runInInjectionContext(() => authGuard())

    expect(result).toBe(true)
  })

  it("should redirect to login when user is not authenticated", () => {
    authService.getCurrentUser.and.returnValue(null)

    const result = TestBed.runInInjectionContext(() => authGuard())

    expect(result).toBe(false)
    expect(router.navigate).toHaveBeenCalledWith(["/auth/login"])
  })
})
