const admin = require("firebase-admin")
const chalk = require("chalk")

console.log(chalk.black("🔧 PropManager Firestore Setup"))

// Check if service account file exists
const fs = require("fs")
const serviceAccountPath = "./service-account-dev.json"

if (!fs.existsSync(serviceAccountPath)) {
  console.log(chalk.red("❌ Service account file not found!"))
  console.log(chalk.yellow("\n📋 Setup Instructions:"))
  console.log(chalk.white("1. Go to Firebase Console > Project Settings > Service Accounts"))
  console.log(chalk.white('2. Click "Generate new private key"'))
  console.log(chalk.white('3. Save the file as "service-account-dev.json" in this directory'))
  console.log(chalk.white("4. Run this setup script again\n"))
  process.exit(1)
}

// Initialize Firebase Admin
try {
  const serviceAccount = require(serviceAccountPath)

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: `https://${serviceAccount.project_id}-default-rtdb.firebaseio.com`,
  })

  console.log(chalk.green("✅ Firebase Admin initialized successfully"))
  console.log(chalk.blue(`📊 Project ID: ${serviceAccount.project_id}`))

  // Test Firestore connection
  const db = admin.firestore()

  db.collection("test")
    .doc("connection")
    .set({
      timestamp: new Date(),
      message: "Connection test successful",
    })
    .then(() => {
      console.log(chalk.green("✅ Firestore connection test successful"))

      // Clean up test document
      return db.collection("test").doc("connection").delete()
    })
    .then(() => {
      console.log(chalk.green("✅ Setup completed successfully!"))
      console.log(chalk.yellow("\n🌱 Ready to seed database. Run: npm run seed"))
      process.exit(0)
    })
    .catch((error) => {
      console.error(chalk.red("❌ Firestore connection failed:"), error)
      process.exit(1)
    })
} catch (error) {
  console.error(chalk.red("❌ Setup failed:"), error)
  process.exit(1)
}
