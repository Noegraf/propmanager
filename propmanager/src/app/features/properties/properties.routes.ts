import type { Routes } from "@angular/router"
import { authGuard } from "../../core/guards/auth-guard"

export const propertiesRoutes: Routes = [
  {
    path: "",
    loadComponent: () => import("./properties-list/properties-list.component").then((m) => m.PropertiesListComponent),
    canActivate: [authGuard],
  },
  {
    path: "nueva",
    loadComponent: () => import("./property-form/property-form.component").then((m) => m.PropertyFormComponent),
    canActivate: [authGuard],
  },
  {
    path: ":id",
    loadComponent: () => import("./property-form/property-form.component").then((m) => m.PropertyFormComponent),
    canActivate: [authGuard],
  },
  {
    path: ":id/editar",
    loadComponent: () => import("./property-form/property-form.component").then((m) => m.PropertyFormComponent),
    canActivate: [authGuard],
  },
]
