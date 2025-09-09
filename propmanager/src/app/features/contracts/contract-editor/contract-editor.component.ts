import { Component, type OnInit } from "@angular/core"
import { CommonModule } from "@angular/common"
import { FormsModule } from "@angular/forms"
import { RouterModule } from "@angular/router"
import { MatCardModule } from "@angular/material/card"
import { MatButtonModule } from "@angular/material/button"
import { MatIconModule } from "@angular/material/icon"
import { MatTabsModule } from "@angular/material/tabs"
import { MatSelectModule } from "@angular/material/select"
import { MatInputModule } from "@angular/material/input"
import { MatFormFieldModule } from "@angular/material/form-field"
import { MatChipsModule } from "@angular/material/chips"
import { MatExpansionModule } from "@angular/material/expansion"

interface ContractVariable {
  key: string
  label: string
  value: string
  category: string
  placeholder?: string
}

@Component({
  selector: "app-contract-editor",
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    MatSelectModule,
    MatInputModule,
    MatFormFieldModule,
    MatChipsModule,
    MatExpansionModule,
  ],
  templateUrl: "./contract-editor.component.html",
  styleUrls: ["./contract-editor.component.scss"],
})
export class ContractEditorComponent implements OnInit {
  selectedTemplate = "standard"
  contractContent = ""
  previewContent = ""

  contractVariables: ContractVariable[] = [
    // Empresa
    { key: "EMPRESA_NOMBRE", label: "Nombre de la Empresa", value: "PropManager S.A.", category: "Empresa" },
    { key: "EMPRESA_DIRECCION", label: "Dirección", value: "Av. Principal 123", category: "Empresa" },
    { key: "EMPRESA_TELEFONO", label: "Teléfono", value: "+54 11 1234-5678", category: "Empresa" },
    { key: "EMPRESA_EMAIL", label: "Email", value: "info@propmanager.com", category: "Empresa" },

    // Huésped
    { key: "HUESPED_NOMBRE", label: "Nombre del Huésped", value: "Juan Pérez", category: "Huésped" },
    { key: "HUESPED_DNI", label: "DNI", value: "12.345.678", category: "Huésped" },
    { key: "HUESPED_TELEFONO", label: "Teléfono", value: "+54 11 9876-5432", category: "Huésped" },
    { key: "HUESPED_EMAIL", label: "Email", value: "juan.perez@email.com", category: "Huésped" },

    // Propiedad
    { key: "PROPIEDAD_NOMBRE", label: "Nombre de la Propiedad", value: "Casa del Mar", category: "Propiedad" },
    { key: "PROPIEDAD_DIRECCION", label: "Dirección", value: "Av. Costanera 456", category: "Propiedad" },
    { key: "PROPIEDAD_CAPACIDAD", label: "Capacidad", value: "6 personas", category: "Propiedad" },

    // Fechas
    { key: "FECHA_CHECKIN", label: "Check-in", value: "15/01/2024", category: "Fechas" },
    { key: "FECHA_CHECKOUT", label: "Check-out", value: "18/01/2024", category: "Fechas" },
    { key: "FECHA_CONTRATO", label: "Fecha del Contrato", value: "10/01/2024", category: "Fechas" },

    // Financiero
    { key: "PRECIO_TOTAL", label: "Precio Total", value: "$45.000", category: "Financiero" },
    { key: "PRECIO_NOCHE", label: "Precio por Noche", value: "$15.000", category: "Financiero" },
    { key: "LIMPIEZA", label: "Limpieza", value: "$5.000", category: "Financiero" },
    { key: "SENA", label: "Seña", value: "$15.000", category: "Financiero" },
  ]

  contractOptions = [
    { key: "standard", title: "Estándar", desc: "Contrato básico para estadías cortas (1 a 7 días)." },
    { key: "premium", title: "Premium", desc: "Contrato con cláusulas extendidas y servicios adicionales." },
    { key: "extended", title: "Estadía Extendida", desc: "Contrato adaptado a reservas largas (más de 15 días)." },
  ]

  ngOnInit() {
    this.loadTemplate()
  }

  loadTemplate() {
    const templates = {
      standard: `CONTRATO DE ALQUILER TEMPORARIO (ESTÁNDAR)

Entre [EMPRESA_NOMBRE], con domicilio en [EMPRESA_DIRECCION], en adelante "EL LOCADOR", y [HUESPED_NOMBRE], DNI [HUESPED_DNI], en adelante "EL LOCATARIO", se conviene lo siguiente:

PRIMERA: OBJETO
El LOCADOR alquila al LOCATARIO la propiedad ubicada en [PROPIEDAD_DIRECCION], denominada "[PROPIEDAD_NOMBRE]", con capacidad para [PROPIEDAD_CAPACIDAD].

SEGUNDA: PLAZO
El contrato tendrá vigencia desde [FECHA_CHECKIN] a las 15:00 hs hasta [FECHA_CHECKOUT] a las 10:00 hs.

TERCERA: PRECIO
El precio total es [PRECIO_TOTAL], equivalente a [PRECIO_NOCHE] por noche, más [LIMPIEZA] en concepto de limpieza.

CUARTA: PAGO
El LOCATARIO abona una seña de [SENA] al momento de la firma, completando el saldo al check-in.`,

      premium: `CONTRATO DE ALQUILER TEMPORARIO (PREMIUM)

Entre [EMPRESA_NOMBRE], con domicilio en [EMPRESA_DIRECCION], en adelante "EL LOCADOR", y [HUESPED_NOMBRE], DNI [HUESPED_DNI], en adelante "EL LOCATARIO", acuerdan:

PRIMERA: OBJETO
El LOCADOR alquila al LOCATARIO la propiedad ubicada en [PROPIEDAD_DIRECCION], denominada "[PROPIEDAD_NOMBRE]", equipada para [PROPIEDAD_CAPACIDAD].

SEGUNDA: PLAZO
Vigencia desde [FECHA_CHECKIN] (15:00 hs) hasta [FECHA_CHECKOUT] (10:00 hs).

TERCERA: PRECIO Y SERVICIOS
El precio total es [PRECIO_TOTAL], incluyendo [PRECIO_NOCHE] por noche. Este contrato incluye además: limpieza intermedia semanal, provisión de ropa blanca y acceso a servicios adicionales según disponibilidad.

CUARTA: DEPÓSITO Y SEÑA
El LOCATARIO abona una seña de [SENA] al momento de la firma. Se establece un depósito de garantía equivalente al 20% del valor del contrato, reembolsable al finalizar la estadía en caso de no existir daños.`,

      extended: `CONTRATO DE ALQUILER TEMPORARIO (ESTADÍA EXTENDIDA)

Entre [EMPRESA_NOMBRE], con domicilio en [EMPRESA_DIRECCION], en adelante "EL LOCADOR", y [HUESPED_NOMBRE], DNI [HUESPED_DNI], en adelante "EL LOCATARIO", se acuerda:

PRIMERA: OBJETO
El LOCADOR da en alquiler al LOCATARIO la propiedad ubicada en [PROPIEDAD_DIRECCION], denominada "[PROPIEDAD_NOMBRE]", con capacidad para [PROPIEDAD_CAPACIDAD].

SEGUNDA: PLAZO
Este contrato es válido desde [FECHA_CHECKIN] hasta [FECHA_CHECKOUT], pudiendo renovarse por períodos adicionales de común acuerdo.

TERCERA: PRECIO Y PAGOS
El precio total del período es de [PRECIO_TOTAL]. El LOCATARIO abonará [PRECIO_NOCHE] por noche o el monto mensual acordado. El pago será efectuado en forma anticipada cada 15 días.

CUARTA: CONDICIONES ESPECIALES
Incluye [LIMPIEZA] por limpieza inicial. Servicios de mantenimiento básico están incluidos. Cualquier reparación mayor será responsabilidad del LOCADOR. El LOCATARIO se compromete a respetar las normas del consorcio o vecindario.`,
    }

    this.contractContent = templates[this.selectedTemplate as keyof typeof templates]
    this.updatePreview()
  }

  onTemplateChange() {
    this.loadTemplate()
  }

  insertVariable(variableKey: string) {
    const variableTag = `[${variableKey}]`
    this.contractContent += " " + variableTag
    this.updatePreview()
  }

  updatePreview() {
    let preview = this.contractContent

    this.contractVariables.forEach((variable) => {
      const regex = new RegExp(`\\[${variable.key}\\]`, "g")
      preview = preview.replace(regex, variable.value)
    })

    this.previewContent = preview.replace(/\n/g, "<br>")
  }

  onVariableChange() {
    this.updatePreview()
  }

  getVariableCategories(): string[] {
    return [...new Set(this.contractVariables.map((v) => v.category))]
  }

  getVariablesByCategory(category: string): ContractVariable[] {
    return this.contractVariables.filter((v) => v.category === category)
  }

  saveTemplate() {
    console.log("Guardando plantilla...", this.contractContent)
  }

  downloadPDF() {
    console.log("Descargando PDF...")
  }
}
