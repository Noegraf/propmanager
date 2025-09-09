import type { Routes } from "@angular/router"
import { authGuard } from "../../core/guards/auth-guard"

export const contractsRoutes: Routes = [
  {
    path: "",
    loadComponent: () => import("./contract-list/contract-list.component").then((m) => m.ContractListComponent),
    canActivate: [authGuard],
  },
  {
    path: "nuevo",
    loadComponent: () => import("./contract-editor/contract-editor.component").then((m) => m.ContractEditorComponent),
    canActivate: [authGuard],
  },
  {
    path: ":id",
    loadComponent: () => import("./contract-detail/contract-detail.component").then((m) => m.ContractDetailComponent),
    canActivate: [authGuard],
  },
  {
    path: ":id/editar",
    loadComponent: () => import("./contract-editor/contract-editor.component").then((m) => m.ContractEditorComponent),
    canActivate: [authGuard],
  },
]
