export type UserRole = "superadmin" | "admin" | "user"

export interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  displayName?: string
  role: UserRole
  isActive: boolean
  createdAt: Date
  updatedAt: Date
  lastLoginAt?: Date
  profileImage?: string
  phone?: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterCredentials {
  email: string
  password: string
  displayName: string
}

export interface CreateUserRequest {
  email: string
  password: string
  firstName: string
  lastName: string
  role: UserRole
  phone?: string
}

export interface UpdateUserRequest {
  firstName?: string
  lastName?: string
  role?: UserRole
  isActive?: boolean
  phone?: string
  profileImage?: string
}
