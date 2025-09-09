export interface Notification {
  id?: string
  userId: string
  title: string
  message: string
  type: "info" | "success" | "warning" | "error"
  category: "reservation" | "payment" | "task" | "system" | "reminder"
  isRead: boolean
  actionUrl?: string
  actionLabel?: string
  data?: Record<string, any>
  expiresAt?: Date
  createdAt: Date
  readAt?: Date
}

export interface CreateNotificationRequest {
  userId: string
  title: string
  message: string
  type: "info" | "success" | "warning" | "error"
  category: "reservation" | "payment" | "task" | "system" | "reminder"
  actionUrl?: string
  actionLabel?: string
  data?: Record<string, any>
  expiresAt?: Date
}

export interface NotificationPreferences {
  email: boolean
  push: boolean
  categories: {
    reservation: boolean
    payment: boolean
    task: boolean
    system: boolean
    reminder: boolean
  }
}
