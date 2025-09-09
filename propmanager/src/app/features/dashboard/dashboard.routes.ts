import type { Routes } from "@angular/router"
import { DashboardComponent } from "./dashboard.component"
import * as path from "path"

export const dashboardRoutes: Routes = [
  {
    path: "",
    component: DashboardComponent,
  },
  {
    path: "analytics",
    loadComponent: () => import("./analytics/analytics.component").then((m) => m.AnalyticsComponent),
  },
  {
    path: "reports",
    loadComponent: () => import("./reports/reports.component").then((m) => m.ReportsComponent),
  },
  {
    path: "kpis",
    loadComponent: () => import("./kpis/kpis.component").then((m) => m.KpisComponent),
  },

]
