import { z } from 'zod'

export const customerSegments = ['hospital', 'clinica', 'laboratorio', 'distribuidor'] as const
export const customerStatuses = ['activo', 'inactivo'] as const

export const customerSchema = z.object({
  id: z.string(),
  code: z.string().min(3, 'El código es requerido'),
  businessName: z.string().min(3, 'La razón social es requerida'),
  taxId: z.string().min(5, 'El documento fiscal es requerido'),
  contactName: z.string().min(3, 'El contacto es requerido'),
  email: z.string().email('Ingrese un email válido'),
  phone: z.string().min(6, 'El teléfono es requerido'),
  segment: z.enum(customerSegments),
  address: z.string().min(3, 'La dirección es requerida'),
  city: z.string().min(2, 'La ciudad es requerida'),
  country: z.string().min(2, 'El país es requerido'),
  creditLimit: z.number().min(0, 'El límite no puede ser negativo'),
  paymentTerms: z.string().min(2, 'Las condiciones de pago son requeridas'),
  status: z.enum(customerStatuses),
  lastPurchaseAt: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
})

export const customerFormSchema = customerSchema.omit({
  id: true,
  lastPurchaseAt: true,
  createdAt: true,
  updatedAt: true,
})

export type Customer = z.infer<typeof customerSchema>
export type CustomerFormValues = z.infer<typeof customerFormSchema>
