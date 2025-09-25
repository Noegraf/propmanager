const fs = require("fs")
const path = require("path")

class ProjectAnalyzer {
  constructor() {
    this.srcPath = path.join(__dirname, "../src")
    this.errors = []
    this.warnings = []
    this.components = []
    this.services = []
    this.models = []
  }

  analyze() {
    console.log("🔍 INICIANDO ANÁLISIS DEL PROYECTO PROPMANAGER\n")
    console.log("==================================================\n")

    this.analyzeModels()
    this.analyzeServices()
    this.analyzeComponents()
    this.generateReport()
  }

  analyzeModels() {
    const modelsPath = path.join(this.srcPath, "app/models")
    if (!fs.existsSync(modelsPath)) {
      this.errors.push("❌ Directorio de modelos no encontrado")
      return
    }

    const modelFiles = fs.readdirSync(modelsPath).filter((file) => file.endsWith(".model.ts"))

    modelFiles.forEach((file) => {
      const filePath = path.join(modelsPath, file)
      const content = fs.readFileSync(filePath, "utf8")

      const model = {
        name: file.replace(".model.ts", ""),
        path: filePath,
        interfaces: this.extractInterfaces(content),
        types: this.extractTypes(content),
        exports: this.extractExports(content),
      }

      this.models.push(model)
    })

    console.log(`📋 Modelos analizados: ${this.models.length}`)
  }

  analyzeServices() {
    const servicesPath = path.join(this.srcPath, "app/core/services")
    if (!fs.existsSync(servicesPath)) {
      this.errors.push("❌ Directorio de servicios no encontrado")
      return
    }

    const serviceFiles = fs.readdirSync(servicesPath).filter((file) => file.endsWith(".service.ts"))

    serviceFiles.forEach((file) => {
      const filePath = path.join(servicesPath, file)
      const content = fs.readFileSync(filePath, "utf8")

      const service = {
        name: file.replace(".service.ts", ""),
        path: filePath,
        methods: this.extractMethods(content),
        imports: this.extractImports(content),
        dependencies: this.extractDependencies(content),
      }

      this.services.push(service)
    })

    console.log(`🔧 Servicios analizados: ${this.services.length}`)
  }

  analyzeComponents() {
    this.analyzeComponentsInDirectory(path.join(this.srcPath, "app/features"))
    this.analyzeComponentsInDirectory(path.join(this.srcPath, "app/shared/components"))

    console.log(`🧩 Componentes analizados: ${this.components.length}`)
  }

  analyzeComponentsInDirectory(dirPath) {
    if (!fs.existsSync(dirPath)) return

    const items = fs.readdirSync(dirPath)

    items.forEach((item) => {
      const itemPath = path.join(dirPath, item)
      const stat = fs.statSync(itemPath)

      if (stat.isDirectory()) {
        // Buscar componente en este directorio
        const componentFile = path.join(itemPath, `${item}.component.ts`)
        const templateFile = path.join(itemPath, `${item}.component.html`)

        if (fs.existsSync(componentFile)) {
          const content = fs.readFileSync(componentFile, "utf8")
          let templateContent = ""

          if (fs.existsSync(templateFile)) {
            templateContent = fs.readFileSync(templateFile, "utf8")
          }

          const component = {
            name: item,
            path: componentFile,
            templatePath: templateFile,
            methods: this.extractMethods(content),
            properties: this.extractProperties(content),
            imports: this.extractImports(content),
            templateMethods: this.extractTemplateMethodCalls(templateContent),
            templateProperties: this.extractTemplatePropertyReferences(templateContent),
            hasTemplate: fs.existsSync(templateFile),
          }

          this.components.push(component)

          // Verificar consistencia entre template y componente
          this.checkComponentTemplateConsistency(component)
        }

        // Recursivamente analizar subdirectorios
        this.analyzeComponentsInDirectory(itemPath)
      }
    })
  }

  checkComponentTemplateConsistency(component) {
    if (!component.hasTemplate) return

    // Verificar métodos faltantes
    component.templateMethods.forEach((method) => {
      if (!component.methods.includes(method)) {
        this.errors.push(`❌ ${component.name}: Método faltante en template: ${method}`)
      }
    })

    // Verificar propiedades faltantes
    component.templateProperties.forEach((property) => {
      if (!component.properties.includes(property)) {
        this.errors.push(`❌ ${component.name}: Propiedades faltantes en template: ${property}`)
      }
    })
  }

  extractInterfaces(content) {
    const interfaceRegex = /export interface (\w+)/g
    const interfaces = []
    let match

    while ((match = interfaceRegex.exec(content)) !== null) {
      interfaces.push(match[1])
    }

    return interfaces
  }

  extractTypes(content) {
    const typeRegex = /export type (\w+)/g
    const types = []
    let match

    while ((match = typeRegex.exec(content)) !== null) {
      types.push(match[1])
    }

    return types
  }

  extractExports(content) {
    const exportRegex = /export \{([^}]+)\}/g
    const exports = []
    let match

    while ((match = exportRegex.exec(content)) !== null) {
      const exportItems = match[1].split(",").map((item) => item.trim())
      exports.push(...exportItems)
    }

    return exports
  }

  extractMethods(content) {
    const methodRegex = /(?:async\s+)?(\w+)\s*$$[^)]*$$\s*(?::\s*[^{]+)?\s*\{/g
    const methods = []
    let match

    while ((match = methodRegex.exec(content)) !== null) {
      if (!["constructor", "ngOnInit", "ngOnDestroy"].includes(match[1])) {
        methods.push(match[1])
      }
    }

    return methods
  }

  extractProperties(content) {
    const propertyRegex = /(?:private|public|protected)?\s*(\w+)(?:\s*=|\s*:)/g
    const properties = []
    let match

    while ((match = propertyRegex.exec(content)) !== null) {
      if (!["constructor", "ngOnInit", "ngOnDestroy"].includes(match[1])) {
        properties.push(match[1])
      }
    }

    return properties
  }

  extractImports(content) {
    const importRegex = /import\s+(?:\{[^}]+\}|\w+)\s+from\s+['"]([^'"]+)['"]/g
    const imports = []
    let match

    while ((match = importRegex.exec(content)) !== null) {
      imports.push(match[1])
    }

    return imports
  }

  extractDependencies(content) {
    const injectRegex = /(\w+)\s*=\s*inject$$(\w+)$$/g
    const dependencies = []
    let match

    while ((match = injectRegex.exec(content)) !== null) {
      dependencies.push({
        name: match[1],
        service: match[2],
      })
    }

    return dependencies
  }

  extractTemplateMethodCalls(templateContent) {
    const methodRegex = /$$click$$="(\w+)$$[^)]*$$"|{{ (\w+)$$[^)]*$$ }}/g
    const methods = new Set()
    let match

    while ((match = methodRegex.exec(templateContent)) !== null) {
      const method = match[1] || match[2]
      if (method) {
        methods.add(method)
      }
    }

    return Array.from(methods)
  }

  extractTemplatePropertyReferences(templateContent) {
    const propertyRegex = /(?:\[\w+\]="(\w+)"|{{ (\w+)(?:$$$$)? }}|(\w+)$$$$)/g
    const properties = new Set()
    let match

    while ((match = propertyRegex.exec(templateContent)) !== null) {
      const property = match[1] || match[2] || match[3]
      if (property && !property.includes(".")) {
        properties.add(property)
      }
    }

    return Array.from(properties)
  }

  generateReport() {
    console.log("\n📈 RESUMEN:")
    console.log(`• Modelos: ${this.models.length}`)
    console.log(`• Servicios: ${this.services.length}`)
    console.log(`• Componentes: ${this.components.length}`)
    console.log(`• Errores encontrados: ${this.errors.length}`)
    console.log(`• Advertencias: ${this.warnings.length}`)

    if (this.errors.length > 0) {
      console.log("\n🚨 ERRORES CRÍTICOS:")
      this.errors.forEach((error) => console.log(error))
    }

    if (this.warnings.length > 0) {
      console.log("\n⚠️ ADVERTENCIAS:")
      this.warnings.forEach((warning) => console.log(warning))
    }

    console.log("\n🧩 ANÁLISIS DETALLADO POR COMPONENTE:")
    this.components.forEach((component) => {
      console.log(`\n• ${component.name.toUpperCase()}:`)
      console.log(`  - Métodos: ${component.methods.length}`)
      console.log(`  - Propiedades: ${component.properties.length}`)
      console.log(`  - Métodos en template: ${component.templateMethods.length}`)
      console.log(`  - Propiedades en template: ${component.templateProperties.length}`)
    })

    console.log("\n💡 RECOMENDACIONES:")
    console.log("1. ❗ Corregir errores críticos antes de continuar")
    console.log("2. 🔧 Implementar métodos y propiedades faltantes")
    console.log("3. 📋 Verificar consistencia entre modelos y servicios")
    console.log("4. 🧪 Ejecutar tests después de las correcciones")
  }
}

// Ejecutar análisis
const analyzer = new ProjectAnalyzer()
analyzer.analyze()
