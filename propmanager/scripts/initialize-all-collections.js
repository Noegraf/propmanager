const admin = require("firebase-admin")
const serviceAccount = require("./firebase-service-account.json")

// Try to initialize with default credentials first
try {
  admin.initializeApp()
  console.log("✅ Firebase initialized with default credentials")
} catch (error) {
  console.log("⚠️ Using service account file...")
  try {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      projectId: serviceAccount.project_id,
    })
    console.log("✅ Firebase initialized with service account")
  } catch (serviceError) {
    console.error("❌ Firebase initialization failed:", serviceError.message)
    console.log("Please ensure:")
    console.log("1. Firebase project is properly configured")
    console.log("2. Service account key is in scripts/firebase-service-account.json")
    console.log("3. Firestore is enabled in your Firebase project")
    process.exit(1)
  }
}

const db = admin.firestore()
const auth = admin.auth()

async function initializeAllCollections() {
  console.log("🚀 Initializing all collections...")

  try {
    // 1. Create test user
    console.log("👤 Creating test user...")
    let userRecord
    try {
      userRecord = await auth.getUserByEmail("admin@propmanager.com")
      console.log("✅ User already exists:", userRecord.uid)
    } catch (error) {
      if (error.code === "auth/user-not-found") {
        userRecord = await auth.createUser({
          email: "admin@propmanager.com",
          password: "123456",
          displayName: "Administrador PropManager",
          emailVerified: true,
        })
        console.log("✅ User created:", userRecord.uid)
      } else {
        throw error
      }
    }

    // 2. Create user document in Firestore
    const userDoc = {
      uid: userRecord.uid,
      email: "admin@propmanager.com",
      displayName: "Administrador PropManager",
      role: "admin",
      status: "active",
      isActive: true,
      tenantId: "default-tenant",
      profile: {
        firstName: "Admin",
        lastName: "PropManager",
        preferences: {
          language: "es",
          timezone: "America/Argentina/Buenos_Aires",
          notifications: true,
        },
      },
      permissions: ["read", "write", "delete"],
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      lastLoginAt: admin.firestore.FieldValue.serverTimestamp(),
    }

    await db.collection("users").doc(userRecord.uid).set(userDoc)
    console.log("✅ User document created in Firestore")

    // 3. Create test properties
    console.log("🏠 Creating test properties...")
    const properties = [
      {
        title: "Departamento Centro",
        description: "Hermoso departamento en el centro de la ciudad",
        type: "departamento",
        status: "disponible",
        maxGuests: 4,
        bedrooms: 2,
        bathrooms: 1,
        location: {
          address: "Av. Corrientes 1234",
          city: "Buenos Aires",
          state: "CABA",
          country: "Argentina",
          zipCode: "1043",
          coordinates: {
            lat: -34.6037,
            lng: -58.3816,
          },
        },
        pricing: {
          basePrice: 5000,
          currency: "ARS",
          cleaningFee: 1000,
          extraGuestFee: 500,
        },
        amenities: ["wifi", "aire_acondicionado", "cocina", "tv"],
        images: [],
        isActive: true,
        tenantId: "default-tenant",
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
      {
        title: "Casa Palermo",
        description: "Casa completa en Palermo con jardín",
        type: "casa",
        status: "disponible",
        maxGuests: 6,
        bedrooms: 3,
        bathrooms: 2,
        location: {
          address: "Gurruchaga 567",
          city: "Buenos Aires",
          state: "CABA",
          country: "Argentina",
          zipCode: "1414",
          coordinates: {
            lat: -34.5875,
            lng: -58.426,
          },
        },
        pricing: {
          basePrice: 8000,
          currency: "ARS",
          cleaningFee: 1500,
          extraGuestFee: 800,
        },
        amenities: ["wifi", "aire_acondicionado", "cocina", "tv", "jardin", "parrilla"],
        images: [],
        isActive: true,
        tenantId: "default-tenant",
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
    ]

    for (const property of properties) {
      const docRef = await db.collection("properties").add(property)
      console.log("✅ Property created:", docRef.id, "-", property.title)
    }

    // 4. Create test reservations
    console.log("📅 Creating test reservations...")
    const reservations = [
      {
        propertyId: "property-1", // Will be updated with actual ID
        guestInfo: {
          name: "Juan Pérez",
          email: "juan.perez@email.com",
          phone: "+54 11 1234-5678",
          document: "12345678",
        },
        startDate: new Date("2024-01-15"),
        endDate: new Date("2024-01-20"),
        numberOfGuests: 2,
        status: "confirmada",
        paymentStatus: "pagado",
        pricing: {
          basePrice: 25000,
          cleaningFee: 1000,
          serviceFee: 2500,
          taxes: 3750,
          discounts: 0,
          totalAmount: 32250,
          currency: "ARS",
          pricingType: "estandar",
          breakdown: [
            {
              description: "Precio base (5 noches)",
              amount: 25000,
              type: "base",
            },
            {
              description: "Limpieza",
              amount: 1000,
              type: "fee",
            },
            {
              description: "Servicio",
              amount: 2500,
              type: "fee",
            },
            {
              description: "Impuestos",
              amount: 3750,
              type: "tax",
            },
          ],
        },
        paymentInfo: {
          method: "transferencia",
          status: "pagado",
          amount: 32250,
          paidAmount: 32250,
          remainingAmount: 0,
        },
        taskIds: [],
        tenantId: "default-tenant",
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
    ]

    for (const reservation of reservations) {
      const docRef = await db.collection("reservations").add(reservation)
      console.log("✅ Reservation created:", docRef.id, "-", reservation.guestInfo.name)
    }

    // 5. Create test payments
    console.log("💰 Creating test payments...")
    const payments = [
      {
        reservationId: "reservation-1", // Will be updated with actual ID
        amount: 32250,
        paidAmount: 32250,
        status: "pagado",
        method: "transferencia",
        concept: "pago_completo",
        description: "Pago completo de reserva",
        dueDate: new Date("2024-01-10"),
        paidAt: new Date("2024-01-10"),
        receiptNumber: "REC-001",
        tenantId: "default-tenant",
        createdBy: userRecord.uid,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
    ]

    for (const payment of payments) {
      const docRef = await db.collection("payments").add(payment)
      console.log("✅ Payment created:", docRef.id, "- $", payment.amount)
    }

    // 6. Create test tasks
    console.log("✅ Creating test tasks...")
    const tasks = [
      {
        title: "Check-in Juan Pérez",
        description: "Realizar check-in para la reserva de Juan Pérez",
        type: "checkin",
        status: "completada",
        priority: "alta",
        category: "huesped",
        dueDate: new Date("2024-01-15"),
        completedAt: new Date("2024-01-15"),
        reservationId: "reservation-1",
        propertyId: "property-1",
        assignedTo: userRecord.uid,
        createdBy: "system",
        tenantId: "default-tenant",
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
      {
        title: "Limpieza general",
        description: "Limpieza completa del departamento",
        type: "limpieza",
        status: "pendiente",
        priority: "media",
        category: "limpieza",
        dueDate: new Date("2024-01-21"),
        propertyId: "property-1",
        assignedTo: userRecord.uid,
        createdBy: userRecord.uid,
        tenantId: "default-tenant",
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
    ]

    for (const task of tasks) {
      const docRef = await db.collection("tasks").add(task)
      console.log("✅ Task created:", docRef.id, "-", task.title)
    }

    console.log("🎉 All collections initialized successfully!")
    console.log("")
    console.log("📋 Summary:")
    console.log("- User: admin@propmanager.com / 123456")
    console.log("- Properties: 2 created")
    console.log("- Reservations: 1 created")
    console.log("- Payments: 1 created")
    console.log("- Tasks: 2 created")
    console.log("")
    console.log("🚀 You can now run: ng serve")
  } catch (error) {
    console.error("❌ Error initializing collections:", error)
    process.exit(1)
  }
}

// Run the initialization
initializeAllCollections()
  .then(() => {
    console.log("✅ Initialization completed")
    process.exit(0)
  })
  .catch((error) => {
    console.error("❌ Initialization failed:", error)
    process.exit(1)
  })
