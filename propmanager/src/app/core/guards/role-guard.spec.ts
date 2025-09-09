import { TestBed } from "@angular/core/testing"
import { Router } from "@angular/router"
import { roleGuard } from "./role-guard"
import { AuthService } from "../services/auth.service"
import type { User } from "../../models/user.model"

describe("roleGuard", () => {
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

  it("should allow access when user has required role", (done) => {
    const mockUser: User = {
      id: "1",
      email: "admin@test.com",
     
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    authService.getCurrentUser.and.returnValue(Promise.resolve(mockUser))

    const guard = TestBed.runInInjectionContext(() => roleGuard(["admin"]))
    const result = guard({} as any, {} as any)

    if (result && typeof result === "object" && "subscribe" in result) {
      result.subscribe((canActivate: boolean) => {
        expect(canActivate).toBe(true)
        done()
      })
    } else {
      expect(result).toBe(true)
      done()
    }
  })

  it("should deny access when user does not have required role", (done) => {
    const mockUser: User = {
      id: "1",
      email: "user@test.com",
      role: "user",
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    authService.getCurrentUser.and.returnValue(Promise.resolve(mockUser))

    const guard = TestBed.runInInjectionContext(() => roleGuard(["admin"]))
    const result = guard({} as any, {} as any)

    if (result && typeof result === "object" && "subscribe" in result) {
      result.subscribe((canActivate: boolean) => {
        expect(canActivate).toBe(false)
        done()
      })
    } else {
      expect(result).toBe(false)
      done()
    }
  })

  it("should redirect when user is not authenticated", (done) => {
    authService.getCurrentUser.and.returnValue(Promise.resolve(null))

    const guard = TestBed.runInInjectionContext(() => roleGuard(["admin"]))
    const result = guard({} as any, {} as any)

    if (result && typeof result === "object" && "subscribe" in result) {
      result.subscribe((canActivate: boolean) => {
        expect(canActivate).toBe(false)
        expect(router.navigate).toHaveBeenCalledWith(["/auth/login"])
        done()
      })
    } else {
      expect(result).toBe(false)
      expect(router.navigate).toHaveBeenCalledWith(["/auth/login"])
      done()
    }
  })
})
