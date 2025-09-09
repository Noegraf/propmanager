
import admin from 'firebase-admin';
import { readFileSync } from 'fs';
import chalk from 'chalk';

// Load service account
const serviceAccount = JSON.parse(readFileSync('./service-account-dev.json', 'utf8'));

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function cleanAllData() {
  console.log(chalk.yellow('🧹 Cleaning all Firestore data...'));
  
  const collections = ['reservations', 'properties', 'configuration', 'users', 'tasks'];
  
  for (const collectionName of collections) {
    try {
      const snapshot = await db.collection(collectionName).get();
      const batch = db.batch();
      
      snapshot.docs.forEach(doc => {
        batch.delete(doc.ref);
      });
      
      if (snapshot.docs.length > 0) {
        await batch.commit();
        console.log(chalk.gray(`  ✓ Deleted ${snapshot.docs.length} documents from ${collectionName}`));
      } else {
        console.log(chalk.gray(`  • No documents found in ${collectionName}`));
      }
    } catch (error) {
      console.error(chalk.red(`  ❌ Error cleaning ${collectionName}:`), error.message);
    }
  }
  
  console.log(chalk.green('✅ Cleanup completed!'));
}

cleanAllData().then(() => process.exit(0));
