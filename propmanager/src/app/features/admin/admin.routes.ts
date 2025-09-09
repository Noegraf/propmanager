import type { Routes } from "@angular/router"

export const adminRoutes: Routes = [
  {
    path: "",
    loadComponent: () => import("./admin-users/admin-users.component").then((m) => m.AdminUsersComponent),
  },
  {
    path: "users",
    loadComponent: () => import("./users/users.component").then((m) => m.UsersComponent),
  },
]
