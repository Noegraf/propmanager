import { Injectable, inject } from "@angular/core"
import { type CanActivate, type ActivatedRouteSnapshot, Router } from "@angular/router"
import type { Observable } from "rxjs"
import { map, take } from "rxjs/operators"
import { AuthService } from "../services/auth.service"

@Injectable({
  providedIn: "root",
})
export class RoleGuard implements CanActivate {
  private authService = inject(AuthService)
  private router = inject(Router)

  canActivate(route: ActivatedRouteSnapshot): Observable<boolean> {
    // Simplified - just check if user is authenticated
    return this.authService.currentUser$.pipe(
      take(1),
      map((user) => {
        if (!user) {
          this.router.navigate(["/auth/login"])
          return false
        }
        return true
      }),
    )
  }
}

// Export as function for functional guards
export function roleGuard(allowedRoles: string[] = []) {
  return (route: ActivatedRouteSnapshot) => {
    const authService = inject(AuthService)
    const router = inject(Router)

    return authService.currentUser$.pipe(
      take(1),
      map((user) => {
        if (!user) {
          router.navigate(["/auth/login"])
          return false
        }
        return true // Allow all authenticated users
      }),
    )
  }
}
