import { Injectable, inject } from "@angular/core"
import { type Observable, of } from "rxjs"
import { FirestoreService } from "./firestore.service"
import type { Task, CreateTaskRequest } from "../../models/task.model"

@Injectable({
  providedIn: "root",
})
export class TaskService {
  private firestoreService = inject(FirestoreService)

  getTasks(): Observable<Task[]> {
    return this.getAllTasks()
  }

  getAllTasks(): Observable<Task[]> {
    // Mock implementation
    return of([] as Task[])
  }

  getTaskById(id: string): Observable<Task | null> {
    // Mock implementation
    return of(null)
  }

  createTask(task: CreateTaskRequest): Observable<string> {
    // Mock implementation
    return of("mock-id")
  }

  updateTask(id: string, task: Partial<Task>): Observable<void> {
    // Mock implementation
    return of(void 0)
  }

  deleteTask(id: string): Observable<void> {
    // Mock implementation
    return of(void 0)
  }

  getTasksByPropertyId(propertyId: string): Observable<Task[]> {
    // Mock implementation
    return of([] as Task[])
  }

  getTasksByReservationId(reservationId: string): Observable<Task[]> {
    // Mock implementation
    return of([] as Task[])
  }

  getTasksByReservation(reservationId: string): Observable<Task[]> {
    return this.getTasksByReservationId(reservationId)
  }

  getTasksByAssigneeId(assigneeId: string): Observable<Task[]> {
    // Mock implementation
    return of([] as Task[])
  }

  getTasksByStatus(status: string): Observable<Task[]> {
    // Mock implementation
    return of([] as Task[])
  }

  getTasksByPriority(priority: string): Observable<Task[]> {
    // Mock implementation
    return of([] as Task[])
  }

  completeTask(id: string): Observable<void> {
    // Mock implementation
    return of(void 0)
  }

  toggleChecklistItem(taskId: string, index: number): Observable<void> {
    // Mock implementation
    return of(void 0)
  }

  private filterTasks(tasks: Task[], query: string): Task[] {
    return tasks.filter((task) => {
      return (
        task.title.toLowerCase().includes(query.toLowerCase()) ||
        task.description?.toLowerCase().includes(query.toLowerCase()) ||
        (task.assignedTo && task.assignedTo.toLowerCase().includes(query.toLowerCase())) ||
        task.status.toLowerCase().includes(query.toLowerCase()) ||
        task.priority.toLowerCase().includes(query.toLowerCase())
      )
    })
  }
}
