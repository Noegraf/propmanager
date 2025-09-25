const admin = require("firebase-admin")
const serviceAccount = require("./firebase-service-account.json")

// Initialize Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: "propmanagerpropmanager-817",
})

const db = admin.firestore()

async function setupDatabase() {
  console.log("🚀 Iniciando configuración de la base de datos...")

  try {
    // Create sample user
    const sampleUserId = "sample-user-123"
    await db
      .collection("users")
      .doc(sampleUserId)
      .set({
        email: "admin@propmanager.com",
        displayName: "Administrador",
        role: "admin",
        preferences: {
          theme: "light",
          language: "es",
          notifications: true,
        },
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      })

    // Create sample properties
    const properties = [
      {
        id: "prop-001",
        name: "Casa de Playa Miramar",
        type: "house",
        address: "Av. Costanera 123, Miramar",
        city: "Lima",
        country: "Perú",
        bedrooms: 3,
        bathrooms: 2,
        maxGuests: 6,
        basePrice: 150,
        currency: "USD",
        status: "active",
        amenities: ["wifi", "pool", "parking", "kitchen"],
        images: ["https://example.com/image1.jpg"],
        description: "Hermosa casa frente al mar con todas las comodidades",
        ownerId: sampleUserId,
      },
      {
        id: "prop-002",
        name: "Departamento Centro Histórico",
        type: "apartment",
        address: "Jr. Ucayali 456, Centro",
        city: "Lima",
        country: "Perú",
        bedrooms: 2,
        bathrooms: 1,
        maxGuests: 4,
        basePrice: 80,
        currency: "USD",
        status: "active",
        amenities: ["wifi", "kitchen", "heating"],
        images: ["https://example.com/image2.jpg"],
        description: "Acogedor departamento en el corazón de la ciudad",
        ownerId: sampleUserId,
      },
    ]

    for (const property of properties) {
      await db
        .collection("properties")
        .doc(property.id)
        .set({
          ...property,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        })
    }

    // Create sample reservations
    const reservations = [
      {
        id: "res-001",
        propertyId: "prop-001",
        guestInfo: {
          name: "Juan Pérez",
          email: "juan@email.com",
          phone: "+51987654321",
          guests: 4,
        },
        checkIn: new Date("2024-03-15"),
        checkOut: new Date("2024-03-20"),
        nights: 5,
        pricing: {
          baseAmount: 750,
          taxes: 135,
          fees: 50,
          total: 935,
          breakdown: [
            { concept: "Alojamiento", description: "5 noches x $150", amount: 750, type: "base" },
            { concept: "Impuestos", description: "IGV 18%", amount: 135, type: "tax" },
            { concept: "Limpieza", description: "Tarifa única", amount: 50, type: "fee" },
          ],
        },
        status: "confirmed",
        paymentStatus: "paid",
        ownerId: sampleUserId,
      },
      {
        id: "res-002",
        propertyId: "prop-002",
        guestInfo: {
          name: "María García",
          email: "maria@email.com",
          phone: "+51912345678",
          guests: 2,
        },
        checkIn: new Date("2024-04-01"),
        checkOut: new Date("2024-04-05"),
        nights: 4,
        pricing: {
          baseAmount: 320,
          taxes: 57.6,
          fees: 30,
          total: 407.6,
          breakdown: [
            { concept: "Alojamiento", description: "4 noches x $80", amount: 320, type: "base" },
            { concept: "Impuestos", description: "IGV 18%", amount: 57.6, type: "tax" },
            { concept: "Limpieza", description: "Tarifa única", amount: 30, type: "fee" },
          ],
        },
        status: "pending",
        paymentStatus: "pending",
        ownerId: sampleUserId,
      },
    ]

    for (const reservation of reservations) {
      await db
        .collection("reservations")
        .doc(reservation.id)
        .set({
          ...reservation,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        })
    }

    // Create sample payments
    const payments = [
      {
        id: "pay-001",
        reservationId: "res-001",
        amount: 935,
        currency: "USD",
        method: "credit_card",
        status: "completed",
        transactionId: "txn_123456789",
        description: "Pago reserva Casa de Playa Miramar",
        ownerId: sampleUserId,
      },
    ]

    for (const payment of payments) {
      await db
        .collection("payments")
        .doc(payment.id)
        .set({
          ...payment,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        })
    }

    // Create sample tasks
    const tasks = [
      {
        id: "task-001",
        propertyId: "prop-001",
        reservationId: "res-001",
        title: "Limpieza pre-llegada",
        description: "Realizar limpieza profunda antes de la llegada del huésped",
        type: "cleaning",
        status: "completed",
        priority: "high",
        dueDate: new Date("2024-03-14"),
        assignedTo: "Equipo de limpieza",
        checklist: [
          { item: "Aspirar todas las habitaciones", completed: true },
          { item: "Limpiar baños", completed: true },
          { item: "Cambiar sábanas", completed: true },
          { item: "Revisar amenities", completed: true },
        ],
        ownerId: sampleUserId,
      },
      {
        id: "task-002",
        propertyId: "prop-002",
        title: "Mantenimiento aire acondicionado",
        description: "Revisar y limpiar filtros del aire acondicionado",
        type: "maintenance",
        status: "pending",
        priority: "medium",
        dueDate: new Date("2024-03-30"),
        assignedTo: "Técnico HVAC",
        checklist: [
          { item: "Revisar filtros", completed: false },
          { item: "Limpiar unidad exterior", completed: false },
          { item: "Probar funcionamiento", completed: false },
        ],
        ownerId: sampleUserId,
      },
    ]

    for (const task of tasks) {
      await db
        .collection("tasks")
        .doc(task.id)
        .set({
          ...task,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        })
    }

    // Create sample contracts
    const contracts = [
      {
        id: "contract-001",
        propertyId: "prop-001",
        reservationId: "res-001",
        type: "rental_agreement",
        title: "Contrato de Alquiler - Casa de Playa Miramar",
        content: `
          CONTRATO DE ALQUILER VACACIONAL
          
          Entre el propietario y el huésped se establece el siguiente acuerdo:
          
          1. PROPIEDAD: Casa de Playa Miramar
          2. PERÍODO: Del 15 al 20 de Marzo, 2024
          3. HUÉSPEDES: Máximo 6 personas
          4. PRECIO: $935 USD total
          
          TÉRMINOS Y CONDICIONES:
          - Check-in: 15:00 hrs
          - Check-out: 11:00 hrs
          - No se permiten mascotas
          - Prohibido fumar en interiores
          - Respetar a los vecinos
        `,
        status: "signed",
        signedAt: new Date("2024-03-10"),
        signerInfo: {
          name: "Juan Pérez",
          email: "juan@email.com",
          signature: "digital_signature_hash",
        },
        ownerId: sampleUserId,
      },
    ]

    for (const contract of contracts) {
      await db
        .collection("contracts")
        .doc(contract.id)
        .set({
          ...contract,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        })
    }

    console.log("✅ Base de datos configurada exitosamente")
    console.log("📊 Datos creados:")
    console.log("   - 1 usuario de prueba")
    console.log("   - 2 propiedades")
    console.log("   - 2 reservas")
    console.log("   - 1 pago")
    console.log("   - 2 tareas")
    console.log("   - 1 contrato")
  } catch (error) {
    console.error("❌ Error configurando la base de datos:", error)
  } finally {
    process.exit(0)
  }
}

// Run setup
setupDatabase()
