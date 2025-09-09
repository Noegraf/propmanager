const admin = require("firebase-admin")
const { program } = require("commander")
const chalk = require("chalk")

// Configure command line options
program
  .option("-e, --env <environment>", "Environment (dev|prod)", "dev")
  .option("-c, --config <path>", "Path to service account key", "./service-account-dev.json")
  .parse()

const options = program.opts()

// Initialize Firebase Admin
const serviceAccount = require(options.config)

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: `https://${serviceAccount.project_id}-default-rtdb.firebaseio.com`,
})

const db = admin.firestore()

// Sample data
const sampleProperties = [
  {
    title: "Apartamento Moderno en Palermo",
    description:
      "Hermoso apartamento de 2 ambientes en el corazón de Palermo, completamente equipado y con excelente ubicación.",
    type: "apartamento",
    status: "disponible",
    bedrooms: 2,
    bathrooms: 1,
    maxGuests: 4,
    area: 65,
    location: {
      address: "Av. Santa Fe 3500",
      city: "Buenos Aires",
      state: "CABA",
      country: "Argentina",
      zipCode: "1425",
    },
    pricing: {
      basePrice: 8500,
      currency: "ARS",
      cleaningFee: 2000,
      serviceFee: 1200,
      taxRate: 21,
      additionalGuestFee: 1000,
      additionalGuestThreshold: 2,
    },
    amenities: [
      { name: "WiFi", icon: "wifi" },
      { name: "Aire Acondicionado", icon: "ac_unit" },
      { name: "Cocina Equipada", icon: "kitchen" },
      { name: "TV", icon: "tv" },
    ],
    images: ["/modern-apartment-living.png"],
    rules: ["No fumar", "No mascotas", "Horario de silencio: 22:00 - 08:00"],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    title: "Casa con Jardín en San Isidro",
    description:
      "Amplia casa familiar con jardín privado, ideal para familias que buscan tranquilidad cerca de la ciudad.",
    type: "casa",
    status: "disponible",
    bedrooms: 3,
    bathrooms: 2,
    maxGuests: 6,
    area: 120,
    location: {
      address: "Belgrano 450",
      city: "San Isidro",
      state: "Buenos Aires",
      country: "Argentina",
      zipCode: "1642",
    },
    pricing: {
      basePrice: 12000,
      currency: "ARS",
      cleaningFee: 3000,
      serviceFee: 1800,
      taxRate: 21,
      additionalGuestFee: 1500,
      additionalGuestThreshold: 4,
    },
    amenities: [
      { name: "WiFi", icon: "wifi" },
      { name: "Jardín", icon: "grass" },
      { name: "Parrilla", icon: "outdoor_grill" },
      { name: "Estacionamiento", icon: "local_parking" },
      { name: "Piscina", icon: "pool" },
    ],
    images: ["/house-with-garden.png"],
    rules: ["Mascotas permitidas", "No fumar en interiores", "Máximo 6 personas"],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    title: "Estudio Minimalista en Recoleta",
    description: "Estudio moderno y minimalista en Recoleta, perfecto para viajeros de negocios o parejas.",
    type: "estudio",
    status: "disponible",
    bedrooms: 1,
    bathrooms: 1,
    maxGuests: 2,
    area: 35,
    location: {
      address: "Av. Callao 1200",
      city: "Buenos Aires",
      state: "CABA",
      country: "Argentina",
      zipCode: "1023",
    },
    pricing: {
      basePrice: 6500,
      currency: "ARS",
      cleaningFee: 1500,
      serviceFee: 800,
      taxRate: 21,
      additionalGuestFee: 800,
      additionalGuestThreshold: 1,
    },
    amenities: [
      { name: "WiFi", icon: "wifi" },
      { name: "Aire Acondicionado", icon: "ac_unit" },
      { name: "Kitchenette", icon: "kitchen" },
      { name: "Smart TV", icon: "smart_tv" },
    ],
    images: ["/modern-studio-apartment.png"],
    rules: ["No fumar", "No mascotas", "Máximo 2 personas"],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
]

const sampleReservations = [
  {
    tenantId: "default",
    propertyId: "", // Will be set after properties are created
    guestInfo: {
      name: "María González",
      email: "maria.gonzalez@email.com",
      phone: "+54 9 11 1234-5678",
      document: "12345678",
    },
    startDate: new Date("2025-02-15"),
    endDate: new Date("2025-02-20"),
    numberOfGuests: 2,
    status: "confirmada",
    paymentStatus: "pagado",
    paymentMethod: "transferencia",
    pricing: {
      basePrice: 42500,
      cleaningFee: 2000,
      serviceFee: 1200,
      totalAmount: 54915,
      currency: "ARS",
      taxes: 9215,
      discounts: 0,
      pricingType: "estandar",
      breakdown: [
        { description: "5 noches × $8,500", amount: 42500, type: "base" },
        { description: "Tarifa de limpieza", amount: 2000, type: "tarifa" },
        { description: "Tarifa de servicio", amount: 1200, type: "tarifa" },
        { description: "Impuestos (21%)", amount: 9215, type: "impuesto" },
      ],
      nights: 5,
      pricePerNight: 8500,
    },
    paymentInfo: {
      method: "transferencia",
      status: "pagado",
      amount: 54915,
      paidAmount: 54915,
      remainingAmount: 0,
    },
    nombreHuesped: "María González",
    emailHuesped: "maria.gonzalez@email.com",
    telefonoHuesped: "+54 9 11 1234-5678",
    taskIds: [],
    notes: "Cliente VIP, check-in temprano solicitado",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    tenantId: "default",
    propertyId: "", // Will be set after properties are created
    guestInfo: {
      name: "Carlos Rodríguez",
      email: "carlos.rodriguez@email.com",
      phone: "+54 9 11 9876-5432",
      document: "87654321",
    },
    startDate: new Date("2025-03-01"),
    endDate: new Date("2025-03-07"),
    numberOfGuests: 4,
    status: "pendiente",
    paymentStatus: "seña",
    paymentMethod: "efectivo",
    pricing: {
      basePrice: 72000,
      cleaningFee: 3000,
      serviceFee: 1800,
      totalAmount: 92148,
      currency: "ARS",
      taxes: 15348,
      discounts: 0,
      pricingType: "estandar",
      breakdown: [
        { description: "6 noches × $12,000", amount: 72000, type: "base" },
        { description: "Tarifa de limpieza", amount: 3000, type: "tarifa" },
        { description: "Tarifa de servicio", amount: 1800, type: "tarifa" },
        { description: "Impuestos (21%)", amount: 15348, type: "impuesto" },
      ],
      nights: 6,
      pricePerNight: 12000,
    },
    paymentInfo: {
      method: "efectivo",
      status: "seña",
      amount: 92148,
      paidAmount: 20000,
      remainingAmount: 72148,
    },
    nombreHuesped: "Carlos Rodríguez",
    emailHuesped: "carlos.rodriguez@email.com",
    telefonoHuesped: "+54 9 11 9876-5432",
    taskIds: [],
    notes: "Familia con niños, solicitar cuna",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
]

const systemConfiguration = {
  exchangeRate: 1200,
  defaultCurrency: "ARS",
  taxRate: 21,
  commissionRate: 15,
  cleaningFeeDefault: 2000,
  serviceFeeDefault: 1000,
  checkInTime: "15:00",
  checkOutTime: "11:00",
  cancellationPolicy: "flexible",
  emailNotificationsEnabled: true,
  smsNotificationsEnabled: false,
  paymentMethods: ["efectivo", "transferencia", "tarjeta"],
  companyName: "PropManager",
  companyEmail: "info@propmanager.com",
  companyPhone: "+54 11 1234-5678",
  companyAddress: "Buenos Aires, Argentina",
  createdAt: new Date(),
  updatedAt: new Date(),
}



async function seedDatabase() {
  try {
    console.log(chalk.blue("🌱 Starting database seeding..."))

    // 1. Create system configuration
    console.log(chalk.yellow("📋 Creating system configuration..."))
    await db.collection("configuration").doc("system-config").set(systemConfiguration)
    console.log(chalk.green("✅ System configuration created"))

    // 2. Create properties
    console.log(chalk.yellow("🏠 Creating properties..."))
    const propertyIds = []

    for (const property of sampleProperties) {
      const docRef = await db.collection("properties").add(property)
      propertyIds.push(docRef.id)
      console.log(chalk.green(`✅ Property created: ${property.title} (ID: ${docRef.id})`))
    }

    // 3. Create reservations with property references
    console.log(chalk.yellow("📅 Creating reservations..."))

    // Assign properties to reservations
    sampleReservations[0].propertyId = propertyIds[0] // Apartamento Palermo
    sampleReservations[1].propertyId = propertyIds[1] // Casa San Isidro

    for (const reservation of sampleReservations) {
      const docRef = await db.collection("reservations").add(reservation)
      console.log(chalk.green(`✅ Reservation created: ${reservation.guestInfo.name} (ID: ${docRef.id})`))
    }

    // 4. Create sample tasks (optional)
    console.log(chalk.yellow("📝 Creating sample tasks..."))
    const sampleTasks = [
      {
        title: "Limpieza pre-llegada",
        description: "Limpieza completa del apartamento antes de la llegada del huésped",
        type: "limpieza",
        status: "pendiente",
        priority: "alta",
        dueDate: new Date("2025-02-14"),
        propertyId: propertyIds[0],
        reservationId: "", // Would be set with actual reservation ID
        assignedTo: "",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        title: "Check-in María González",
        description: "Recibir a la huésped y entregar llaves",
        type: "checkin",
        status: "pendiente",
        priority: "alta",
        dueDate: new Date("2025-02-15T15:00:00"),
        propertyId: propertyIds[0],
        reservationId: "",
        assignedTo: "",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]

    for (const task of sampleTasks) {
      const docRef = await db.collection("tasks").add(task)
      console.log(chalk.green(`✅ Task created: ${task.title} (ID: ${docRef.id})`))
    }

    console.log(chalk.green.bold("\n🎉 Database seeding completed successfully!"))
    console.log(chalk.blue("\n📊 Summary:"))
    console.log(chalk.white(`   • ${sampleProperties.length} properties created`))
    console.log(chalk.white(`   • ${sampleReservations.length} reservations created`))
    console.log(chalk.white(`   • ${sampleTasks.length} tasks created`))
    console.log(chalk.white(`   • 1 system configuration created`))
  } catch (error) {
    console.error(chalk.red("❌ Error seeding database:"), error)
    process.exit(1)
  }
}

async function clearDatabase() {
  try {
    console.log(chalk.yellow("🧹 Clearing existing data..."))

    const collections = ["properties", "reservations", "tasks", "configuration"]

    for (const collectionName of collections) {
      const snapshot = await db.collection(collectionName).get()
      const batch = db.batch()

      snapshot.docs.forEach((doc) => {
        batch.delete(doc.ref)
      })

      if (snapshot.docs.length > 0) {
        await batch.commit()
        console.log(chalk.green(`✅ Cleared ${snapshot.docs.length} documents from ${collectionName}`))
      }
    }
  } catch (error) {
    console.error(chalk.red("❌ Error clearing database:"), error)
  }
}

// Main execution
async function main() {
  console.log(chalk.blue.bold("🚀 PropManager Database Seeder"))
  console.log(chalk.gray(`Environment: ${options.env}`))
  console.log(chalk.gray(`Config: ${options.config}\n`))

  // Clear existing data first
  await clearDatabase()

  // Seed new data
  await seedDatabase()

  process.exit(0)
}

// Run if called directly
if (require.main === module) {
  main()
}

module.exports = { seedDatabase, clearDatabase }
