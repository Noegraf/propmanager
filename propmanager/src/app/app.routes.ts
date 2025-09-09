import type { Routes } from "@angular/router"
import { authGuard } from "./core/guards/auth-guard"
import { MainLayoutComponent } from "./shared/components/main-layout/main-layout.component"

export const routes: Routes = [
  {
    path: "",
    redirectTo: "/dashboard",
    pathMatch: "full",
  },
  {
    path: "login",
    loadComponent: () => import("./features/auth/login/login.component").then((m) => m.LoginComponent),
  },
  {
    path: "register",
    loadComponent: () => import("./features/auth/register/register.component").then((m) => m.RegisterComponent),
  },
  {
    path: "forgot-password",
    loadComponent: () =>
      import("./features/auth/forgot-password/forgot-password.component").then((m) => m.ForgotPasswordComponent),
  },
  {
    path: "",
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: "dashboard",
        loadChildren: () => import("./features/dashboard/dashboard.routes").then((m) => m.dashboardRoutes),
      },
      {
        path: "propiedades",
        loadChildren: () => import("./features/properties/properties.routes").then((m) => m.propertiesRoutes),
      },
      {
        path: "reservas",
        loadChildren: () => import("./features/reservations/reservations.routes").then((m) => m.RESERVATIONS_ROUTES),
      },
      {
        path: "tareas",
        loadChildren: () => import("./features/tasks/tasks.routes").then((m) => m.tasksRoutes),
      },
      {
        path: "contratos",
        loadChildren: () => import("./features/contracts/contracts.routes").then((m) => m.contractsRoutes),
      },
      {
        path: "pagos",
        loadChildren: () => import("./features/payments/payments.routes").then((m) => m.paymentsRoutes),
      },
      {
        path: "disponibilidad",
        loadChildren: () => import("./features/availability/availability.routes").then((m) => m.availabilityRoutes),
      },
      {
        path: "configuracion",
        loadComponent: () =>
          import("./features/configuration/configuration.component").then((m) => m.ConfigurationComponent),
      },
      {
        path: "admin",
        loadChildren: () => import("./features/admin/admin.routes").then((m) => m.adminRoutes),
      },
      {
        path: "debug",
        loadComponent: () =>
          import("./shared/components/debug-panel/debug-panel.component").then((m) => m.DebugPanelComponent),
      },
    ],
  },
  {
    path: "**",
    loadComponent: () => import("./not-found/not-found.component").then((m) => m.NotFoundComponent),
  },
]
