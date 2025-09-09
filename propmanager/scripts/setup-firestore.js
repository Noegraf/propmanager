// Script para configurar Firestore con datos iniciales
import { initializeApp } from "firebase/app"
import { getFirestore, doc, setDoc } from "firebase/firestore"

const firebaseConfig = {
  // Agrega tu configuración de Firebase aquí
}

const app = initializeApp(firebaseConfig)
const db = getFirestore(app)

async function setupFirestore() {
  try {
    console.log("Setting up Firestore collections...")

    // 1. Crear configuración del sistema
    await setDoc(doc(db, "configuration", "system-config"), {
      exchangeRate: 1200,
      defaultCurrency: "ARS",
      taxRate: 21,
      commissionRate: 15,
      cleaningFeeDefault: 2000,
      serviceFeeDefault: 1000,
      checkInTime: "15:00",
      checkOutTime: "11:00",
      paymentMethods: ["efectivo", "transferencia", "tarjeta", "cheque"],
      cancellationPolicy: "flexible",
      emailNotificationsEnabled: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    console.log("✅ Configuration created")

    // 2. Crear índices para reservations (esto debes hacerlo en Firebase Console)
    console.log("📋 Create these indexes in Firebase Console:")
    console.log("- Collection: reservations, Fields: propertyId (Ascending), startDate (Ascending)")
    console.log("- Collection: reservations, Fields: status (Ascending), createdAt (Descending)")
    console.log("- Collection: reservations, Fields: paymentStatus (Ascending), createdAt (Descending)")

    // 3. Crear reglas de seguridad sugeridas
    console.log("🔒 Update Firestore Security Rules:")
    console.log(`
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Properties - solo usuarios autenticados
    match /properties/{propertyId} {
      allow read, write: if request.auth != null;
    }
    
    // Reservations - solo usuarios autenticados
    match /reservations/{reservationId} {
      allow read, write: if request.auth != null;
    }
    
    // Configuration - solo usuarios autenticados pueden leer
    match /configuration/{configId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null; // Ajustar según roles
    }
    
    // Users - solo el propio usuario puede leer/escribir sus datos
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
    `)

    console.log("🎉 Firestore setup completed!")
  } catch (error) {
    console.error("Error setting up Firestore:", error)
  }
}

setupFirestore()
