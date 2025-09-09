export interface Contract {
  id?: string
  tenantId: string
  reservationId?: string
  propertyId?: string
  templateId: string
  type: "estandar" | "premium" | "extendida" | "personalizado"
  title: string
  content: string
  variables: ContractVariable[]
  status: "borrador" | "activo" | "firmado" | "vencido" | "cancelado"
  version: number
  metadata: ContractMetadata
  createdAt: Date
  updatedAt: Date
  signedAt?: Date
  expiresAt?: Date
}

export interface ContractVariable {
  key: string
  label: string
  value: string
  category: "empresa" | "huesped" | "propiedad" | "fechas" | "financiero" | "personalizado"
  type: "text" | "number" | "date" | "currency" | "boolean"
  required: boolean
  description?: string
}

export interface ContractMetadata {
  author: string
  lastModifiedBy: string
  wordCount: number
  pageCount: number
  language: string
  tags: string[]
  customFields: Record<string, any>
}

export interface ContractTemplate {
  id?: string
  name: string
  type: "estandar" | "premium" | "extendida"
  description: string
  content: string
  variables: ContractVariable[]
  isActive: boolean
  isDefault: boolean
  category: string
  createdAt: Date
  updatedAt: Date
}

export interface CreateContractRequest {
  reservationId?: string
  propertyId?: string
  templateId: string
  type: "estandar" | "premium" | "extendida" | "personalizado"
  title: string
  customVariables?: Record<string, string>
  expiresAt?: Date
}

export interface UpdateContractRequest {
  title?: string
  content?: string
  variables?: ContractVariable[]
  status?: "borrador" | "activo" | "firmado" | "vencido" | "cancelado"
  expiresAt?: Date
}

export interface ContractSignRequest {
  contractId: string
  signatureData: string
  signerInfo: {
    name: string
    email: string
    ip: string
    userAgent: string
  }
}
