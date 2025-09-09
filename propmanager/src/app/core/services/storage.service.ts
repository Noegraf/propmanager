import { Injectable, inject } from "@angular/core"
import { Storage, ref, uploadBytes, getDownloadURL } from "@angular/fire/storage"
import { type Observable, from } from "rxjs"

@Injectable({
  providedIn: "root",
})
export class StorageService {
  private storage = inject(Storage)

  uploadFile(file: File, path: string): Observable<string> {
    const filePath = `${path}/${Date.now()}_${file.name}`
    const storageRef = ref(this.storage, filePath)

    return from(uploadBytes(storageRef, file).then(() => getDownloadURL(storageRef)))
  }

  uploadFileToPath(path: string, file: File): Observable<string> {
    const storageRef = ref(this.storage, path)

    return from(uploadBytes(storageRef, file).then(() => getDownloadURL(storageRef)))
  }

  async deleteFile(url: string): Promise<void> {
    try {
      const storageRef = ref(this.storage, url)
      // Note: Firebase doesn't have a direct delete by URL method
      // You would need to store the path or extract it from the URL
      console.log("File deletion requested for:", url)
    } catch (error) {
      console.error("Error deleting file:", error)
      throw error
    }
  }
}
