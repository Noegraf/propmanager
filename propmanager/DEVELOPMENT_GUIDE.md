# 🚀 PropManager - Guía Completa de Desarrollo

## 📋 Índice
1. [Estructura del Proyecto](#estructura-del-proyecto)
2. [Cómo Agregar una Nueva Funcionalidad](#cómo-agregar-una-nueva-funcionalidad)
3. [Sistema de Logs y Errores](#sistema-de-logs-y-errores)
4. [Patrones de Desarrollo](#patrones-de-desarrollo)
5. [Testing](#testing)
6. [Deployment](#deployment)

---

## 🏗️ Estructura del Proyecto

\`\`\`
src/app/
├── core/
│   ├── services/          # Servicios globales
│   ├── guards/           # Guards de autenticación y roles
│   └── interceptors/     # Interceptores HTTP
├── features/
│   └── [feature-name]/   # Nueva funcionalidad
│       ├── components/   # Componentes específicos
│       ├── services/     # Servicios de la funcionalidad
│       ├── models/       # Interfaces y tipos
│       └── [feature].routes.ts
├── shared/
│   ├── components/       # Componentes reutilizables
│   ├── pipes/           # Pipes personalizados
│   └── utils/           # Utilidades
└── models/              # Modelos globales
\`\`\`

---

## 🚀 Cómo Agregar una Nueva Funcionalidad

### 1. Planificación
- [ ] Definir el objetivo de la funcionalidad
- [ ] Identificar los modelos de datos necesarios
- [ ] Diseñar la interfaz de usuario
- [ ] Planificar las rutas y navegación
- [ ] Considerar permisos y roles

### 2. Estructura de Archivos

\`\`\`
src/app/
├── core/
│   ├── services/          # Servicios globales
│   ├── guards/           # Guards de autenticación y roles
│   └── interceptors/     # Interceptores HTTP
├── features/
│   └── [feature-name]/   # Nueva funcionalidad
│       ├── components/   # Componentes específicos
│       ├── services/     # Servicios de la funcionalidad
│       ├── models/       # Interfaces y tipos
│       └── [feature].routes.ts
├── shared/
│   ├── components/       # Componentes reutilizables
│   ├── pipes/           # Pipes personalizados
│   └── utils/           # Utilidades
└── models/              # Modelos globales
\`\`\`

### 3. Pasos para Crear una Nueva Funcionalidad

#### Paso 1: Crear el Modelo
\`\`\`typescript
// src/app/models/[feature].model.ts
export interface NewFeature {
  id?: string
  name: string
  description: string
  createdAt: Date
  updatedAt: Date
}

export interface CreateNewFeatureRequest {
  name: string
  description: string
}
\`\`\`

#### Paso 2: Crear el Servicio
\`\`\`typescript
// src/app/features/[feature]/services/[feature].service.ts
import { Injectable, inject } from '@angular/core'
import { FirestoreService } from '../../../core/services/firestore.service'
import { LoggerService } from '../../../core/services/logger.service'

@Injectable({
  providedIn: 'root'
})
export class NewFeatureService {
  private firestoreService = inject(FirestoreService)
  private logger = inject(LoggerService)
  private collectionName = 'newFeatures'

  create(data: CreateNewFeatureRequest) {
    this.logger.info('Creating new feature', data)
    return this.firestoreService.create(this.collectionName, {
      ...data,
      createdAt: new Date(),
      updatedAt: new Date()
    })
  }

  getAll() {
    return this.firestoreService.getAll<NewFeature>(this.collectionName)
  }

  getById(id: string) {
    return this.firestoreService.getById<NewFeature>(this.collectionName, id)
  }

  update(id: string, data: Partial<NewFeature>) {
    return this.firestoreService.update(this.collectionName, id, {
      ...data,
      updatedAt: new Date()
    })
  }

  delete(id: string) {
    return this.firestoreService.delete(this.collectionName, id)
  }
}
\`\`\`

#### Paso 3: Crear el Componente Lista
\`\`\`typescript
// src/app/features/[feature]/components/list/list.component.ts
import { Component, OnInit, inject } from '@angular/core'
import { CommonModule } from '@angular/common'
import { RouterModule } from '@angular/router'
import { NewFeatureService } from '../../services/[feature].service'
import { LoggerService } from '../../../../core/services/logger.service'

@Component({
  selector: 'app-[feature]-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h1>Features</h1>
        <button class="btn btn-primary" routerLink="/[feature]/new">
          <mat-icon>add</mat-icon>
          Nuevo
        </button>
      </div>
      
      <div class="content-grid" *ngIf="!loading">
        <div class="card" *ngFor="let item of items">
          <h3>{{ item.name }}</h3>
          <p>{{ item.description }}</p>
          <div class="card-actions">
            <button class="btn btn-sm" [routerLink]="['/[feature]/edit', item.id]">
              Editar
            </button>
            <button class="btn btn-sm btn-danger" (click)="delete(item.id!)">
              Eliminar
            </button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class NewFeatureListComponent implements OnInit {
  private service = inject(NewFeatureService)
  private logger = inject(LoggerService)
  
  items: NewFeature[] = []
  loading = true

  ngOnInit() {
    this.loadItems()
  }

  loadItems() {
    this.service.getAll().subscribe({
      next: (items) => {
        this.items = items
        this.loading = false
        this.logger.info('Features loaded', { count: items.length })
      },
      error: (error) => {
        this.logger.error('Error loading features', error)
        this.loading = false
      }
    })
  }

  delete(id: string) {
    if (confirm('¿Estás seguro?')) {
      this.service.delete(id).subscribe({
        next: () => {
          this.items = this.items.filter(item => item.id !== id)
          this.logger.info('Feature deleted', { id })
        },
        error: (error) => {
          this.logger.error('Error deleting feature', error)
        }
      })
    }
  }
}
\`\`\`

#### Paso 4: Crear las Rutas
\`\`\`typescript
// src/app/features/[feature]/[feature].routes.ts
import { Routes } from '@angular/router'

export const newFeatureRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./components/list/list.component').then(m => m.NewFeatureListComponent)
  },
  {
    path: 'new',
    loadComponent: () => import('./components/form/form.component').then(m => m.NewFeatureFormComponent)
  },
  {
    path: 'edit/:id',
    loadComponent: () => import('./components/form/form.component').then(m => m.NewFeatureFormComponent)
  }
]
\`\`\`

#### Paso 5: Agregar al Menú Principal
\`\`\`typescript
// src/app/shared/components/main-layout/main-layout.component.ts
menuItems: MenuItem[] = [
  // ... otros items
  {
    title: 'Nueva Funcionalidad',
    icon: 'new_releases',
    route: '/new-feature'
  }
]
\`\`\`

#### Paso 6: Agregar a las Rutas Principales
\`\`\`typescript
// src/app/app.routes.ts
{
  path: 'new-feature',
  loadChildren: () => import('./features/new-feature/new-feature.routes').then(m => m.newFeatureRoutes)
}
\`\`\`

### 4. Consideraciones Importantes

#### Seguridad
- [ ] Implementar guards de autenticación
- [ ] Validar permisos de rol
- [ ] Sanitizar inputs del usuario
- [ ] Validar datos en el frontend y backend

#### Performance
- [ ] Usar lazy loading para rutas
- [ ] Implementar paginación para listas grandes
- [ ] Optimizar consultas a Firestore
- [ ] Usar OnPush change detection cuando sea posible

#### UX/UI
- [ ] Mostrar estados de carga
- [ ] Implementar manejo de errores
- [ ] Agregar confirmaciones para acciones destructivas
- [ ] Hacer responsive el diseño

#### Testing
- [ ] Crear tests unitarios para servicios
- [ ] Crear tests de componentes
- [ ] Probar flujos de usuario completos

### 5. Comandos Útiles

\`\`\`bash
# Crear nuevo componente
ng generate component features/[feature]/components/[component-name] --standalone

# Crear nuevo servicio
ng generate service features/[feature]/services/[service-name]

# Crear nuevo guard
ng generate guard core/guards/[guard-name]

# Ejecutar tests
npm run test

# Build para producción
npm run build:prod

# Deploy a Firebase
npm run deploy
\`\`\`

### 6. Estructura de Estilos

\`\`\`scss
// Usar variables CSS para consistencia
.page-container {
  padding: var(--spacing-lg);
  max-width: var(--max-width);
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-lg);
}

.content-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: var(--spacing-md);
}
\`\`\`

### 7. Manejo de Errores

\`\`\`typescript
// Siempre usar el LoggerService
try {
  const result = await this.service.create(data)
  this.logger.info('Operation successful', result)
} catch (error) {
  this.logger.error('Operation failed', error)
  // Mostrar mensaje al usuario
}
\`\`\`

### 8. Checklist Final

- [ ] Funcionalidad implementada y probada
- [ ] Estilos aplicados y responsive
- [ ] Manejo de errores implementado
- [ ] Logs agregados para debugging
- [ ] Documentación actualizada
- [ ] Tests creados y pasando
- [ ] Code review completado
- [ ] Deploy realizado
\`\`\`

---

## 🐛 Sistema de Logs y Errores

### Configuración del Logger
El sistema incluye un servicio de logging centralizado que maneja:
- Logs de información
- Errores con stack trace
- Warnings
- Logs de debug (solo en desarrollo)

### Uso del Logger
\`\`\`typescript
// En cualquier componente o servicio:
private logger = inject(LoggerService)

// Diferentes tipos de logs:
this.logger.info('Operación exitosa', { data: resultado })
this.logger.error('Error en la operación', error)
this.logger.warn('Advertencia', { mensaje: 'Algo no está bien' })
this.logger.debug('Debug info', { variable: valor })
\`\`\`

---

## 🎨 Patrones de Desarrollo

### 1. Componentes Standalone
- Todos los componentes deben ser standalone
- Importar solo lo necesario
- Usar inject() en lugar del constructor

### 2. Servicios
- Un servicio por funcionalidad
- Usar FirestoreService para operaciones de base de datos
- Siempre manejar errores con try/catch o .subscribe({ error: ... })

### 3. Formularios
- Usar Reactive Forms
- Validaciones en el FormBuilder
- Mostrar errores de forma clara

### 4. Estilos
- SCSS con CSS puro
- Variables CSS para colores y espaciado
- Mobile-first approach
- Usar clases utilitarias cuando sea apropiado

### 5. Navegación
- Lazy loading para todas las rutas
- Guards para proteger rutas
- Breadcrumbs cuando sea necesario

---

## 🧪 Testing

### Estructura de Tests
\`\`\`
src/app/features/nueva-funcionalidad/
├── pages/
│   └── lista/
│       ├── lista.component.ts
│       ├── lista.component.html
│       ├── lista.component.scss
│       └── lista.component.spec.ts
└── services/
    └── nueva-funcionalidad.service.spec.ts
\`\`\`

### Comandos de Testing
\`\`\`bash
# Ejecutar todos los tests
npm run test

# Tests con coverage
npm run test -- --code-coverage

# Tests en modo watch
npm run test -- --watch
\`\`\`

---

## 🚀 Deployment

### Comandos de Deploy
\`\`\`bash
# Build de producción
npm run build:prod

# Deploy a Firebase
npm run firebase:deploy

# Deploy completo (limpieza + build + deploy)
npm run deploy
\`\`\`

### Checklist Pre-Deploy
- [ ] Tests pasando
- [ ] Build sin errores
- [ ] Firestore rules actualizadas
- [ ] Variables de entorno configuradas
- [ ] Performance optimizada

---

## 📝 Notas Importantes

### Convenciones de Nombres
- **Archivos**: kebab-case (mi-componente.component.ts)
- **Clases**: PascalCase (MiComponente)
- **Variables**: camelCase (miVariable)
- **Constantes**: UPPER_SNAKE_CASE (MI_CONSTANTE)

### Estructura de Commits
\`\`\`
feat: agregar nueva funcionalidad de contratos
fix: corregir error en cálculo de pagos
docs: actualizar documentación de desarrollo
style: mejorar estilos del dashboard
refactor: optimizar servicio de reservas
test: agregar tests para componente de pagos
\`\`\`

### Recursos Útiles
- [Angular Style Guide](https://angular.io/guide/styleguide)
- [Firebase Documentation](https://firebase.google.com/docs)
- [Angular Material](https://material.angular.io/)
- [RxJS Operators](https://rxjs.dev/guide/operators)

---

**¿Dudas?** Consulta este documento o abre un issue en el repositorio.
