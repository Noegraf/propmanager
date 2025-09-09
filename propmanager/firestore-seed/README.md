# PropManager Firestore Seeder

Este proyecto permite sembrar la base de datos Firestore con datos de ejemplo para PropManager.

## 🚀 Configuración Inicial

### 1. Instalar dependencias
\`\`\`bash
npm install
\`\`\`

### 2. Configurar Firebase
1. Ve a [Firebase Console](https://console.firebase.google.com)
2. Selecciona tu proyecto PropManager
3. Ve a **Configuración del proyecto** > **Cuentas de servicio**
4. Haz clic en **Generar nueva clave privada**
5. Guarda el archivo como `service-account-dev.json` en este directorio

### 3. Verificar configuración
\`\`\`bash
npm run setup
\`\`\`

## 📊 Uso

### Sembrar base de datos (desarrollo)
\`\`\`bash
npm run seed
\`\`\`

### Sembrar base de datos (producción)
\`\`\`bash
npm run seed:prod
\`\`\`

### Usar archivo de configuración personalizado
\`\`\`bash
npm run seed -- --config ./mi-config.json
\`\`\`

## 📋 Datos que se crean

### Propiedades (3)
- **Apartamento Moderno en Palermo**: 2 amb, $8,500/noche
- **Casa con Jardín en San Isidro**: 3 hab, $12,000/noche  
- **Estudio Minimalista en Recoleta**: 1 amb, $6,500/noche

### Reservas (2)
- **María González**: Feb 15-20, 2025 (Confirmada, Pagada)
- **Carlos Rodríguez**: Mar 1-7, 2025 (Pendiente, Seña)

### Configuración del Sistema
- Tipo de cambio: $1,200 ARS/USD
- Impuestos: 21%
- Comisión: 15%
- Tarifas por defecto configuradas

### Tareas (2)
- Limpieza pre-llegada
- Check-in programado

## 🔧 Opciones de Comando

\`\`\`bash
# Entorno específico
npm run seed -- --env dev
npm run seed -- --env prod

# Archivo de configuración personalizado
npm run seed -- --config ./path/to/service-account.json

# Ayuda
npm run seed -- --help
\`\`\`

## ⚠️ Importante

- **El script ELIMINA todos los datos existentes** antes de sembrar
- Úsalo solo en entornos de desarrollo/testing
- Para producción, revisa cuidadosamente los datos antes de ejecutar

## 🗂️ Estructura de Colecciones

\`\`\`
firestore/
├── properties/          # Propiedades
├── reservations/        # Reservas
├── tasks/              # Tareas
└── configuration/      # Configuración del sistema
    └── system-config   # Documento de configuración principal
\`\`\`

## 🔍 Verificación

Después de ejecutar el seeder, verifica en Firebase Console que se crearon:

1. ✅ 3 documentos en `properties`
2. ✅ 2 documentos en `reservations` 
3. ✅ 2 documentos en `tasks`
4. ✅ 1 documento en `configuration/system-config`

## 🐛 Solución de Problemas

### Error: "Service account file not found"
- Asegúrate de que `service-account-dev.json` esté en el directorio raíz
- Verifica que el archivo tenga permisos de lectura

### Error: "Permission denied"
- Verifica que la cuenta de servicio tenga permisos de Firestore
- Asegúrate de estar usando el proyecto correcto

### Error: "Project not found"
- Verifica el `project_id` en el archivo de configuración
- Asegúrate de que el proyecto existe en Firebase Console

## 📞 Soporte

Si encuentras problemas, verifica:
1. Configuración de Firebase
2. Permisos de la cuenta de servicio  
3. Reglas de Firestore
4. Logs de error en la consola
