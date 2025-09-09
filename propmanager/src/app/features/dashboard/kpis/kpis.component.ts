import { Component, type OnInit } from "@angular/core"
import { CommonModule } from "@angular/common"
import { MatCardModule } from "@angular/material/card"
import { MatIconModule } from "@angular/material/icon"
import { MatButtonModule } from "@angular/material/button"
import { RouterModule } from "@angular/router"

@Component({
  selector: "app-kpis",
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatButtonModule, RouterModule],
  templateUrl: "./kpis.component.html",
  styleUrls: ["./kpis.component.scss"],
})
export class KpisComponent implements OnInit {
  totalProperties = 24
  activeReservations = 18
  monthlyRevenue = 45000
  occupancyRate = 85

  ngOnInit(): void {
    this.loadDashboardData()
  }

  private loadDashboardData(): void {
    console.log("Loading dashboard data...")
  }
}
