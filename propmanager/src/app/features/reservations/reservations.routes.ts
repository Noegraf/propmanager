import type { Routes } from "@angular/router"

export const RESERVATIONS_ROUTES: Routes = [
  {
    path: "",
    loadComponent: () => import("./list/list.component").then((m) => m.ListComponent),
  },
  {
    path: "nueva",
    loadComponent: () => import("./nueva-reserva/nueva-reserva.component").then((m) => m.NuevaReservaComponent),
  },
  {
    path: ":id",
    loadComponent: () =>
      import("./reservation-detail/reservation-detail.component").then((m) => m.ReservationDetailComponent),
  },
  {
    path: ":id/editar",
    loadComponent: () => import("./nueva-reserva/nueva-reserva.component").then((m) => m.NuevaReservaComponent),
  },
]
