# 🚀 Comandos Rápidos - PropManager

## Desarrollo Local

\`\`\`bash
# Instalar dependencias
npm install

# Ejecutar en desarrollo
ng serve

# Ejecutar con puerto específico
ng serve --port 4200

# Ejecutar con host específico
ng serve --host 0.0.0.0

# Build para desarrollo
ng build

# Build para producción
ng build --configuration production

# Ejecutar tests
ng test

# Ejecutar tests con coverage
ng test --code-coverage

# Ejecutar e2e tests
ng e2e

# Linter
ng lint

# Formatear código
npx prettier --write "src/**/*.{ts,html,scss}"
\`\`\`

## Firebase

\`\`\`bash
# Login a Firebase
firebase login

# Inicializar proyecto
firebase init

# Deploy a Firebase Hosting
firebase deploy --only hosting

# Deploy Firestore rules
firebase deploy --only firestore:rules

# Deploy Storage rules
firebase deploy --only storage

# Deploy completo
firebase deploy

# Ver logs
firebase functions:log

# Emuladores locales
firebase emulators:start

# Solo emulador de Firestore
firebase emulators:start --only firestore

# Solo emulador de Storage
firebase emulators:start --only storage
\`\`\`

## Angular CLI

\`\`\`bash
# Generar componente
ng generate component features/[feature]/components/[component-name] --standalone

# Generar servicio
ng generate service core/services/[service-name]

# Generar guard
ng generate guard core/guards/[guard-name]

# Generar pipe
ng generate pipe shared/pipes/[pipe-name]

# Generar directiva
ng generate directive shared/directives/[directive-name]

# Generar interceptor
ng generate interceptor core/interceptors/[interceptor-name]

# Generar interface
ng generate interface models/[interface-name]

# Generar enum
ng generate enum models/[enum-name]
\`\`\`

## Git

\`\`\`bash
# Clonar repositorio
git clone [repository-url]

# Crear nueva rama
git checkout -b feature/[feature-name]

# Ver estado
git status

# Agregar archivos
git add .

# Commit
git commit -m "feat: [description]"

# Push
git push origin [branch-name]

# Pull
git pull origin main

# Merge
git merge [branch-name]

# Ver historial
git log --oneline

# Ver diferencias
git diff

# Deshacer cambios
git checkout -- [file-name]

# Reset último commit
git reset --soft HEAD~1
\`\`\`

## NPM

\`\`\`bash
# Instalar dependencia
npm install [package-name]

# Instalar dependencia de desarrollo
npm install --save-dev [package-name]

# Desinstalar dependencia
npm uninstall [package-name]

# Actualizar dependencias
npm update

# Verificar dependencias obsoletas
npm outdated

# Auditar seguridad
npm audit

# Arreglar vulnerabilidades
npm audit fix

# Limpiar cache
npm cache clean --force

# Ver dependencias instaladas
npm list

# Ver dependencias globales
npm list -g --depth=0
\`\`\`

## Debugging

\`\`\`bash
# Ejecutar con source maps
ng build --source-map

# Ejecutar con verbose
ng serve --verbose

# Analizar bundle
ng build --stats-json
npx webpack-bundle-analyzer dist/propmanager/stats.json

# Verificar TypeScript
npx tsc --noEmit

# Verificar Angular
ng version
\`\`\`

## Base de Datos

\`\`\`bash
# Backup de Firestore (requiere gcloud CLI)
gcloud firestore export gs://[bucket-name]/[backup-folder]

# Importar a Firestore
gcloud firestore import gs://[bucket-name]/[backup-folder]

# Ejecutar script de migración
npm run migrate

# Seed de datos de prueba
npm run seed
\`\`\`

## Producción

\`\`\`bash
# Build optimizado
npm run build:prod

# Verificar build
npm run build:prod && ls -la dist/

# Deploy automático
npm run deploy

# Verificar deployment
curl -I https://[your-domain].web.app

# Rollback (Firebase)
firebase hosting:clone [source-site-id]:[source-version-id] [target-site-id]
\`\`\`

## Utilidades

\`\`\`bash
# Generar favicon
npx @angular/cli generate app-shell

# Optimizar imágenes
npx imagemin src/assets/images/* --out-dir=src/assets/images/optimized

# Generar PWA
ng add @angular/pwa

# Agregar Material Design
ng add @angular/material

# Agregar Bootstrap
npm install bootstrap
\`\`\`

## Troubleshooting

\`\`\`bash
# Limpiar node_modules
rm -rf node_modules package-lock.json
npm install

# Limpiar cache de Angular
ng cache clean

# Verificar puertos ocupados
lsof -ti:4200

# Matar proceso en puerto
kill -9 $(lsof -ti:4200)

# Verificar versiones
node --version
npm --version
ng version

# Reinstalar Angular CLI
npm uninstall -g @angular/cli
npm install -g @angular/cli@latest
\`\`\`

## Scripts Personalizados (package.json)

\`\`\`json
{
  "scripts": {
    "start": "ng serve",
    "build": "ng build",
    "build:prod": "ng build --configuration production",
    "test": "ng test",
    "lint": "ng lint",
    "e2e": "ng e2e",
    "deploy": "npm run build:prod && firebase deploy",
    "serve:prod": "npm run build:prod && firebase serve",
    "analyze": "ng build --stats-json && npx webpack-bundle-analyzer dist/propmanager/stats.json",
    "format": "npx prettier --write \"src/**/*.{ts,html,scss}\"",
    "migrate": "node scripts/migrate.js",
    "seed": "node scripts/seed.js"
  }
}
