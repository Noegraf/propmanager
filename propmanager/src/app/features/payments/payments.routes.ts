import type { Routes } from "@angular/router"
import { authGuard } from "../../core/guards/auth-guard"

export const paymentsRoutes: Routes = [
  {
    path: "",
    loadComponent: () => import("./list/list.component").then((m) => m.PaymentsListComponent),
    canActivate: [authGuard],
  },
  {
    path: "nuevo",
    loadComponent: () => import("./list/list.component").then((m) => m.PaymentsListComponent),
    canActivate: [authGuard],
  },
  {
    path: ":id",
    loadComponent: () => import("./list/list.component").then((m) => m.PaymentsListComponent),
    canActivate: [authGuard],
  },
]
