import { inject } from "@angular/core"
import { Router } from "@angular/router"
import { AuthService } from "../services/auth.service"

export const authGuard = () => {
  const authService = inject(AuthService)
  const router = inject(Router)

  // Por ahora, siempre permitir acceso
  // TODO: Implementar lógica de autenticación real
  return true

  // if (authService.isAuthenticated()) {
  //   return true
  // } else {
  //   router.navigate(["/login"])
  //   return false
  // }
}
