const fs = require("fs")
const path = require("path")

// Función para extraer clases CSS de un archivo HTML
function extractCSSClasses(htmlContent) {
  const classRegex = /class="([^"]+)"/g
  const classes = new Set()
  let match

  while ((match = classRegex.exec(htmlContent)) !== null) {
    const classNames = match[1].split(/\s+/)
    classNames.forEach((className) => {
      if (className.trim() && !className.startsWith("mat-")) {
        classes.add(className.trim())
      }
    })
  }

  return Array.from(classes).sort()
}

// Función para generar SCSS boilerplate
function generateSCSSBoilerplate(classes, componentName) {
  let scss = `// ===== ${componentName.toUpperCase()} COMPONENT STYLES =====\n`
  scss += `// Usando variables del sistema de diseño global (styles.scss)\n\n`

  classes.forEach((className) => {
    scss += `.${className} {\n  // Estilos específicos para ${className}\n}\n\n`
  })

  return scss
}

// Función para procesar un componente
function processComponent(componentPath) {
  const htmlFile = path.join(componentPath, `${path.basename(componentPath)}.component.html`)
  const scssFile = path.join(componentPath, `${path.basename(componentPath)}.component.scss`)

  if (!fs.existsSync(htmlFile)) {
    console.log(`❌ HTML no encontrado: ${htmlFile}`)
    return
  }

  try {
    const htmlContent = fs.readFileSync(htmlFile, "utf8")
    const classes = extractCSSClasses(htmlContent)

    if (classes.length === 0) {
      console.log(`⚠️  No se encontraron clases CSS en: ${htmlFile}`)
      return
    }

    const componentName = path.basename(componentPath)
    const scssContent = generateSCSSBoilerplate(classes, componentName)

    console.log(`📝 Generando SCSS para ${componentName}:`)
    console.log(`   Clases encontradas: ${classes.join(", ")}`)
    console.log(`   Archivo: ${scssFile}`)

    // Crear el archivo SCSS (comentar la siguiente línea para solo mostrar el contenido)
     fs.writeFileSync(scssFile, scssContent, 'utf8');

    console.log("\n--- CONTENIDO SCSS GENERADO ---")
    console.log(scssContent)
    console.log("--- FIN CONTENIDO ---\n")
  } catch (error) {
    console.error(`❌ Error procesando ${componentPath}:`, error.message)
  }
}

// Función principal
function main() {
  const srcPath = path.join(__dirname, "..", "src", "app")

  // Lista de componentes a procesar
  const components = [
    "shared/components/main-layout",
    "features/dashboard",
    "features/reservations/list",
    "features/properties/list",
    "features/payments/list",
    "features/auth/login",
    "features/auth/register",
  ]

  console.log("🚀 Iniciando generación de SCSS boilerplate...\n")

  components.forEach((componentPath) => {
    const fullPath = path.join(srcPath, componentPath)
    if (fs.existsSync(fullPath)) {
      processComponent(fullPath)
    } else {
      console.log(`❌ Directorio no encontrado: ${fullPath}`)
    }
  })

  console.log("✅ Proceso completado!")
}

// Ejecutar el script
main()
