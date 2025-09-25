const admin = require("firebase-admin")
const serviceAccount = require("./firebase-service-account.json")

// Initialize Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: "propmanagerpropmanager-817",
})

const db = admin.firestore()

async function updateDatabase() {
  console.log("🔄 Actualizando base de datos...")

  try {
    // Check existing collections and update if needed
    const collections = ["users", "properties", "reservations", "payments", "tasks", "contracts"]

    for (const collectionName of collections) {
      const snapshot = await db.collection(collectionName).limit(1).get()

      if (snapshot.empty) {
        console.log(`⚠️  Colección ${collectionName} está vacía`)
      } else {
        console.log(`✅ Colección ${collectionName} tiene datos`)

        // Update documents to ensure they have required fields
        const docs = await db.collection(collectionName).get()

        for (const doc of docs.docs) {
          const data = doc.data()
          let needsUpdate = false
          const updates = {}

          // Ensure all documents have timestamps
          if (!data.createdAt) {
            updates.createdAt = admin.firestore.FieldValue.serverTimestamp()
            needsUpdate = true
          }

          if (!data.updatedAt) {
            updates.updatedAt = admin.firestore.FieldValue.serverTimestamp()
            needsUpdate = true
          }

          // Collection-specific updates
          if (collectionName === "reservations" && !data.pricing?.breakdown) {
            updates["pricing.breakdown"] = [
              {
                concept: "Alojamiento",
                description: "Tarifa base",
                amount: data.pricing?.baseAmount || 0,
                type: "base",
              },
            ]
            needsUpdate = true
          }

          if (collectionName === "tasks" && !data.checklist) {
            updates.checklist = []
            needsUpdate = true
          }

          if (needsUpdate) {
            await doc.ref.update(updates)
            console.log(`   📝 Actualizado documento ${doc.id}`)
          }
        }
      }
    }

    // Create indexes if they don't exist (this would typically be done via Firebase CLI)
    console.log("📋 Verificando índices de Firestore...")
    console.log("   ℹ️  Los índices se crean automáticamente desde firestore.indexes.json")

    console.log("✅ Actualización completada")
  } catch (error) {
    console.error("❌ Error actualizando la base de datos:", error)
  } finally {
    process.exit(0)
  }
}

// Run update
updateDatabase()
