// Script para configurar Firestore con datos iniciales
import { initializeApp } from "firebase/app"
import { getFirestore, doc, setDoc } from "firebase/firestore"

const firebaseConfig = {
  // Agrega tu configuración de Firebase aquí
    "type": "service_account",
  "project_id": "propmanagerpropmanager-817",
  "private_key_id": "0f6e8b1386aa57430a1dcd5f316b04f91630f594",
  "private_key": "-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQCbgsQeYtNPYtGH\n+oJ0+MUQUJD3IG2xTuwqkqVWjkzqfXmw2DPDUboLjH1g/+btYcKVqGVPCEmeE8a4\nwWF5eIgba/vYkCIDxDwTXECaohUCvZ7OL1i8xOet/v4EeA1EjLzIu69QUsaNohJq\nsPkS4fUexz4sh7W0wN0B39YegV5/86w1p5DN7o1FVUg4b3fNbLar3K3ogmB4rkNQ\nZRWgtjd3o84uRq3lArnIr7y7BYLLxzA+PoPHBNP6srUNatC9oCIFNaGOdcK7Ro8y\nSpjTtD8uyL7Sach3RX2xUz2+NsvAU5eCORZJuMrYkPM6I/1GCIoPhpKLzjD/QNeW\nnGqWUXcbAgMBAAECggEAEGU1gxSdPbHn8GOnbGir8h/kYMGg/wAYoxZp6xm+nzxS\nX6QztOSBbmVF9LuWH7HeX4PtBmuTw2BHY8QzoChmhSmZ2Ee95lLCmLHxt7vd5jeS\nrh9Mxj4mRPBs3JDBqVgDMVCkV54ag+Ux9uCoqeZ7vt53vh8it6dbxa5RN08hZPDk\nQffG7bw48pvsGvsZytV49SFoJlAqSM8ysU2NPDlWfDWJ8j9qMh6rEzRTp3bgnlz0\nzLd3onxUbeCpn+OB9xJUfg5qc2HUJQRgJz974TMMmmlnB2lFUvFsWc1KBRzZUEc9\nSvq/KiLtCAUpED/vZuqd81fdzgRtXKRZnd8HIflt7QKBgQDMXVN2VWch9UKFYXkF\nn+Parr7brEPyFqxmNLpJezeHrVJBD0wPvgOzQIhQBWhMufDr3EfQXqzq+hsaZgFf\nWtTMtMEWocrdAdyoKIa+U7KvtM2NIzgwzjA7o/ws+F4SiDIVgozW0z9cgGaeiid4\nTvFz9vH/B04CrEhQmh1l4DcPbQKBgQDCzX1v3yJzMTcQBPQCUzSA0oN1bzHxCsqM\nHaPsVUTJoZlnokW4muUeuwJl4aD8vmWI/mF3l2YVyeJCuzqd1+/TWHYnc5hMC3YM\neRi2eu7NPbMwUgTwHEg/Pxf5qDFLmc/5xlE6aORaNaCS/bfgueHUy8zU8/VWwxia\nd3YSEWSjpwKBgQCXtkCbfFMPto8njXDWaBgy4770PTJDqelaBpK0sjBLHLQPcFe6\n6Ai/LY0EOr9vFipwLhtx6Jbd6cXtFwS10Sxgu18MeherchJpE4zUBjaEkeh2ekrg\nkHDmFZrDl63efBUSOtRrNm+3L+r+jvk2KwS8XfrQpI+ZFGSq0X45fvXhEQKBgQC7\n12B8bqKOh0d8N/p+/3KiQdwnciirMOetAqvdqT9iWmRNbUljwGDtKBEg4tfUv1ez\nKPAdXK1Al2KJTHcyW1XT6vpMAog509dqIZ813wbEfBl8n6pJSkxUSGe7Anc+WjwU\nsyoCc8C2R/3ln6gel79u7XI/alsJ5aik0krVE1aDAwKBgCRe5Azr5aWGUg80D/iE\ne+p8W0DoXrDho+fwXyobvSXegVrQmgnqUkPvFxcsGOoXhG74BapOUJ+69z44/qCP\nJJLCmgTfDmrqgAKYeQ2JZgktKp7qmcFm028a90pZ4zUCa68KevOfE8fT8woSqumY\n6fRY2cMnad5ODE9caZli/83q\n-----END PRIVATE KEY-----\n",
  "client_email": "firebase-adminsdk-fbsvc@propmanagerpropmanager-817.iam.gserviceaccount.com",
  "client_id": "111929146395949011016",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-fbsvc%40propmanagerpropmanager-817.iam.gserviceaccount.com",
  "universe_domain": "googleapis.com"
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
