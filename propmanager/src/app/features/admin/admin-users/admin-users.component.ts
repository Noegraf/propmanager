import { Component, type OnInit, inject } from "@angular/core"
import { CommonModule } from "@angular/common"
import { MatCardModule } from "@angular/material/card"
import { MatButtonModule } from "@angular/material/button"
import { MatIconModule } from "@angular/material/icon"
import { MatChipsModule } from "@angular/material/chips"
import { MatMenuModule } from "@angular/material/menu"
import { MatTableModule } from "@angular/material/table"
import { FirestoreService } from "../../../core/services/firestore.service"
import type { User } from "../../../models/user.model"

@Component({
  selector: "app-admin-users",
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, MatChipsModule, MatMenuModule, MatTableModule],
  templateUrl: "./admin-users.component.html",
  styleUrls: ["./admin-users.component.scss"],
})
export class AdminUsersComponent implements OnInit {
  private firestoreService = inject(FirestoreService)

  users: User[] = []
  loading = true
  displayedColumns: string[] = ["email", "displayName", "isActive", "actions"]

  get totalUsers(): number {
    return this.users.length
  }

  get activeUsers(): number {
    return this.users.filter((user) => user.isActive).length
  }

  get inactiveUsers(): number {
    return this.users.filter((user) => !user.isActive).length
  }

  ngOnInit(): void {
    this.loadUsers()
  }

  loadUsers(): void {
    this.firestoreService.getAll<User>("users").subscribe({
      next: (users: User[]) => {
        this.users = users
        this.loading = false
      },
      error: (error: any) => {
        console.error("Error loading users:", error)
        this.loading = false
      },
    })
  }

  toggleUserStatus(userId: string, isActive: boolean): void {
    this.firestoreService.update("users", userId, { isActive }).subscribe({
      next: () => {
        const user = this.users.find((u) => u.id === userId)
        if (user) {
          user.isActive = isActive
        }
      },
      error: (error: any) => {
        console.error("Error updating user status:", error)
      },
    })
  }
}
