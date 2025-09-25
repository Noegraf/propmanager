const admin = require("firebase-admin")
const serviceAccount = require("../firebase-service-account.json")

// Inicializar Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
})

const db = admin.firestore()

async function createTestData() {
  console.log("🚀 Iniciando creación de datos de prueba...")

  try {
    // 1. Crear propiedades de prueba
    console.log("📍 Creando propiedades...")
    const property1 = await db.collection("properties").add({
      tenantId: "default-tenant",
      title: "Apartamento Moderno en Palermo",
      description: "Hermoso apartamento de 2 ambientes en el corazón de Palermo",
      type: "apartamento",
      status: "activa",
      address: "Av. Santa Fe 3000",
      city: "Buenos Aires",
      country: "Argentina",
      maxGuests: 4,
      bedrooms: 2,
      bathrooms: 1,
      basePrice: 8000,
      cleaningFee: 1500,
      amenities: [
        { id: "wifi", name: "WiFi", icon: "wifi", category: "tecnologia" },
        { id: "ac", name: "Aire Acondicionado", icon: "ac_unit", category: "clima" },
        { id: "kitchen", name: "Cocina", icon: "kitchen", category: "comodidades" },
      ],
      images: [],
      rules: "No fumar, No mascotas, Silencio después de las 22hs",
      checkInTime: "15:00",
      checkOutTime: "11:00",
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: "system",
    })

    const property2 = await db.collection("properties").add({
      tenantId: "default-tenant",
      title: "Casa con Jardín en San Isidro",
      description: "Casa familiar con jardín y parrilla, ideal para familias",
      type: "casa",
      status: "activa",
      address: "Libertador 1500",
      city: "San Isidro",
      country: "Argentina",
      maxGuests: 6,
      bedrooms: 3,
      bathrooms: 2,
      basePrice: 12000,
      cleaningFee: 2000,
      amenities: [
        { id: "wifi", name: "WiFi", icon: "wifi", category: "tecnologia" },
        { id: "parking", name: "Estacionamiento", icon: "local_parking", category: "transporte" },
        { id: "pool", name: "Piscina", icon: "pool", category: "recreacion" },
      ],
      images: [],
      rules: "Mascotas permitidas, No fumar en interiores",
      checkInTime: "16:00",
      checkOutTime: "10:00",
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: "system",
    })

    console.log(`✅ Propiedades creadas: ${property1.id}, ${property2.id}`)

    // 2. Crear reservas de prueba
    console.log("📅 Creando reservas...")
    const startDate1 = new Date()
    startDate1.setDate(startDate1.getDate() + 7) // En 7 días
    const endDate1 = new Date(startDate1)
    endDate1.setDate(endDate1.getDate() + 3) // 3 noches

    const reservation1 = await db.collection("reservations").add({
      tenantId: "default-tenant",
      propertyId: property1.id,
      guestInfo: {
        name: "Juan Pérez",
        email: "juan.perez@email.com",
        phone: "+54 11 1234-5678",
        document: "12345678",
        nationality: "Argentina",
      },
      nombreHuesped: "Juan Pérez",
      emailHuesped: "juan.perez@email.com",
      telefonoHuesped: "+54 11 1234-5678",
      startDate: startDate1,
      endDate: endDate1,
      numberOfGuests: 2,
      guests: [
        { name: "Juan Pérez", age: 35 },
        { name: "María García", age: 32 },
      ],
      status: "confirmada",
      paymentStatus: "seña",
      pricing: {
        basePrice: 24000,
        subtotal: 24000,
        nights: 3,
        cleaningFee: 1500,
        serviceFee: 2400,
        taxes: 3600,
        discountAmount: 0,
        manualAdjustment: 0,
        totalAmount: 31500,
        currency: "ARS",
        breakdown: [
          { description: "Precio base (3 noches)", amount: 24000, type: "base" },
          { description: "Limpieza", amount: 1500, type: "fee" },
          { description: "Servicio (10%)", amount: 2400, type: "fee" },
          { description: "Impuestos (15%)", amount: 3600, type: "tax" },
        ],
      },
      paymentInfo: {
        method: "tarjeta",
        status: "seña",
        amount: 31500,
        paidAmount: 15750,
        remainingAmount: 15750,
      },
      specialRequests: "Llegada temprana si es posible",
      checkInTime: "15:00",
      checkOutTime: "11:00",
      taskIds: [],
      contractIds: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: "system",
      confirmedAt: new Date(),
    })

    console.log(`✅ Reserva creada: ${reservation1.id}`)

    // 3. Crear tareas para la reserva
    console.log("📋 Creando tareas...")
    const tasks = [
      {
        tenantId: "default-tenant",
        title: "Limpieza pre-llegada",
        description: "Realizar limpieza completa antes de la llegada del huésped",
        type: "limpieza",
        status: "pendiente",
        priority: "alta",
        category: "limpieza",
        reservationId: reservation1.id,
        propertyId: property1.id,
        dueDate: new Date(startDate1.getTime() - 24 * 60 * 60 * 1000),
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: "system",
      },
      {
        tenantId: "default-tenant",
        title: "Preparar check-in",
        description: "Preparar documentación y llaves para el check-in",
        type: "check_in",
        status: "pendiente",
        priority: "alta",
        category: "huesped",
        reservationId: reservation1.id,
        propertyId: property1.id,
        dueDate: new Date(startDate1.getTime() - 2 * 60 * 60 * 1000),
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: "system",
      },
    ]

    const taskIds = []
    for (const taskData of tasks) {
      const task = await db.collection("tasks").add(taskData)
      taskIds.push(task.id)
    }

    console.log(`✅ Tareas creadas: ${taskIds.join(", ")}`)

    // 4. Crear pagos para la reserva
    console.log("💳 Creando pagos...")
    const payments = [
      {
        tenantId: "default-tenant",
        reservationId: reservation1.id,
        amount: 15750,
        currency: "ARS",
        status: "pagado",
        method: "tarjeta",
        type: "seña",
        description: "Seña - Reserva apartamento Palermo",
        dueDate: new Date(),
        paidDate: new Date(),
        transactionId: "TXN_001",
        installmentNumber: 1,
        totalInstallments: 2,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: "system",
      },
      {
        tenantId: "default-tenant",
        reservationId: reservation1.id,
        amount: 15750,
        currency: "ARS",
        status: "pendiente",
        method: "tarjeta",
        type: "pago_final",
        description: "Pago final - Reserva apartamento Palermo",
        dueDate: startDate1,
        installmentNumber: 2,
        totalInstallments: 2,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: "system",
      },
    ]

    for (const paymentData of payments) {
      await db.collection("payments").add(paymentData)
    }

    console.log("✅ Pagos creados")

    // 5. Actualizar reserva con IDs de tareas
    await db.collection("reservations").doc(reservation1.id).update({
      taskIds: taskIds,
      updatedAt: new Date(),
    })

    console.log("✅ Reserva actualizada con IDs de tareas")

    // 6. Crear usuario de prueba
    console.log("👤 Creando usuario de prueba...")
    await db.collection("users").add({
      email: "admin@propmanager.com",
      displayName: "Administrador",
      role: "admin",
      status: "active",
      tenantId: "default-tenant",
      phoneNumber: "+54 11 9876-5432",
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: "system",
    })

    console.log("✅ Usuario creado")

    console.log("🎉 ¡Datos de prueba creados exitosamente!")
    console.log("\n�� Resumen:")
    console.log("- 2 propiedades")
    console.log("- 1 reserva confirmada")
    console.log("- 2 tareas pendientes")
    console.log("- 2 pagos (1 pagado, 1 pendiente)")
    console.log("- 1 usuario administrador")
  } catch (error) {
    console.error("❌ Error creando datos de prueba:", error)
  }
}

// Ejecutar script
createTestData()
  .then(() => {
    console.log("✅ Script completado")
    process.exit(0)
  })
  .catch((error) => {
    console.error("❌ Error en el script:", error)
    process.exit(1)
  })
