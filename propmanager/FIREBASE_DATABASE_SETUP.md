# 🔥 Firebase Database Setup Guide

## 📋 Configuración Requerida para la Base de Datos

### 🆕 **Nueva Colección: `configuration`**

Crear la colección `configuration` con el documento `system-config`:

\`\`\`javascript
// Documento: configuration/system-config
{
  id: "system-config",
  exchangeRate: 1200,
  defaultCurrency: "ARS",
  taxRate: 21,
  commissionRate: 15,
  cleaningFeeDefault: 3000,
  serviceFeeDefault: 1500,
  securityDepositDefault: 5000,
  minimumStayDefault: 1,
  maximumStayDefault: 30,
  weeklyDiscountDefault: 12.5,
  monthlyDiscountDefault: 25,
  additionalGuestFeeDefault: 500,
  additionalGuestThresholdDefault: 4,
  checkInTimeDefault: "15:00",
  checkOutTimeDefault: "11:00",
  cancellationPolicyDefault: "flexible",
  paymentTermsDefault: "50% al confirmar, 50% al check-in",
  contractTemplateDefault: "Contrato estándar de alquiler temporal",
  emailNotificationsEnabled: true,
  smsNotificationsEnabled: false,
  autoConfirmReservations: false,
  requireDepositForReservations: true,
  allowPartialPayments: true,
  createdAt: new Date(),
  updatedAt: new Date()
}
\`\`\`

### 🔄 **Actualización de Colecciones Existentes**

#### **Colección `properties`**
Asegurar que todos los documentos tengan la estructura de pricing:

\`\`\`javascript
{
  // ... campos existentes
  pricing: {
    basePrice: number,
    cleaningFee?: number,  // Opcional
    serviceFee?: number,   // Opcional
    taxRate?: number,      // Opcional
    currency: "ARS" | "USD"
  }
}
\`\`\`

#### **Colección `reservations`**
Verificar estructura de pricing en reservas:

\`\`\`javascript
{
  // ... campos existentes
  pricing: {
    basePrice: number,
    cleaningFee?: number,
    serviceFee?: number,
    taxes: number,
    discounts: number,
    totalAmount: number,
    currency: "ARS" | "USD",
    pricingType: string,
    breakdown: any[],
    nights: number,
    pricePerNight: number
  }
}
\`\`\`

### 🔐 **Reglas de Firestore Actualizadas**

Las reglas ya están configuradas en `firestore.rules` e incluyen:

- ✅ Acceso a `configuration` solo para administradores
- ✅ Acceso a `tasks` y `contracts` con permisos apropiados
- ✅ Validación de roles de usuario
- ✅ Seguridad para todas las colecciones

### 📊 **Índices Recomendados**

Agregar a `firestore.indexes.json`:

\`\`\`json
{
  "indexes": [
    {
      "collectionGroup": "configuration",
      "queryScope": "COLLECTION",
      "fields": [
        {
          "fieldPath": "updatedAt",
          "order": "DESCENDING"
        }
      ]
    },
    {
      "collectionGroup": "properties",
      "queryScope": "COLLECTION", 
      "fields": [
        {
          "fieldPath": "ownerId",
          "order": "ASCENDING"
        },
        {
          "fieldPath": "pricing.currency",
          "order": "ASCENDING"
        }
      ]
    }
  ]
}
\`\`\`

### 🚀 **Comandos de Despliegue**

\`\`\`bash
# 1. Desplegar reglas de Firestore
firebase deploy --only firestore:rules

# 2. Desplegar índices
firebase deploy --only firestore:indexes

# 3. Desplegar todo
firebase deploy
\`\`\`

### 📝 **Script de Migración de Datos**

Para actualizar propiedades existentes:

\`\`\`javascript
// Ejecutar en Firebase Console
const batch = db.batch();
const propertiesRef = db.collection('properties');

propertiesRef.get().then((snapshot) => {
  snapshot.docs.forEach((doc) => {
    const data = doc.data();
    if (!data.pricing.cleaningFee) {
      batch.update(doc.ref, {
        'pricing.cleaningFee': 3000,
        'pricing.serviceFee': 1500,
        'updatedAt': new Date()
      });
    }
  });
  
  return batch.commit();
});
\`\`\`

### ✅ **Verificación Post-Despliegue**

1. **Verificar reglas**: Probar acceso con diferentes roles
2. **Verificar índices**: Confirmar que las consultas funcionan
3. **Verificar configuración**: Acceder a `/configuracion` como admin
4. **Verificar datos**: Confirmar que las propiedades tienen pricing completo

### 🔧 **Troubleshooting**

Si hay errores:

\`\`\`bash
# Ver logs de Firebase
firebase functions:log

# Verificar reglas
firebase firestore:rules:get

# Verificar índices
firebase firestore:indexes
\`\`\`

---

**¡Importante!** Ejecutar estos comandos desde la raíz del proyecto Angular donde está el archivo `firebase.json`.
