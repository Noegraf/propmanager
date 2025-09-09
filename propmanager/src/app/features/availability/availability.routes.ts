import type { Routes } from "@angular/router"
import { AvailabilityComponent } from "./availability.component"
import { authGuard } from "../../core/guards/auth-guard"



export const availabilityRoutes: Routes = [
  {
    path: "",
    component: AvailabilityComponent,
  },
]
