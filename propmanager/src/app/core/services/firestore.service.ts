import { Injectable } from "@angular/core"
import { type Observable, from } from "rxjs"
import {
  Firestore,
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
} from "@angular/fire/firestore"
import { inject } from "@angular/core"

@Injectable({
  providedIn: "root",
})
export class FirestoreService {
  private firestore = inject(Firestore)

  create<T>(collectionName: string, data: any): Observable<string> {
    const collectionRef = collection(this.firestore, collectionName)
    return from(addDoc(collectionRef, data).then((docRef) => docRef.id))
  }

  getById<T>(collectionName: string, id: string): Observable<T | null> {
    const docRef = doc(this.firestore, collectionName, id)
    return from(
      getDoc(docRef).then((docSnap) => {
        if (docSnap.exists()) {
          return { id: docSnap.id, ...docSnap.data() } as T
        }
        return null
      }),
    )
  }

  getAll<T>(collectionName: string): Observable<T[]> {
    const collectionRef = collection(this.firestore, collectionName)
    const q = query(collectionRef, orderBy("createdAt", "desc"))

    return from(
      getDocs(q).then((querySnapshot) => {
        const docs: T[] = []
        querySnapshot.forEach((doc) => {
          docs.push({ id: doc.id, ...doc.data() } as T)
        })
        return docs
      }),
    )
  }

  update<T>(collectionName: string, id: string, data: Partial<T>): Observable<void> {
    const docRef = doc(this.firestore, collectionName, id)
    return from(updateDoc(docRef, data as any))
  }

  delete(collectionName: string, id: string): Observable<void> {
    const docRef = doc(this.firestore, collectionName, id)
    return from(deleteDoc(docRef))
  }

  getWhere<T>(collectionName: string, field: string, operator: any, value: any): Observable<T[]> {
    const collectionRef = collection(this.firestore, collectionName)
    const q = query(collectionRef, where(field, operator, value))

    return from(
      getDocs(q).then((querySnapshot) => {
        const docs: T[] = []
        querySnapshot.forEach((doc) => {
          docs.push({ id: doc.id, ...doc.data() } as T)
        })
        return docs
      }),
    )
  }

  getByField<T>(collectionName: string, field: string, value: any): Observable<T[]> {
    return this.getWhere<T>(collectionName, field, "==", value)
  }
}
