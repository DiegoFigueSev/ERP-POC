import { z } from 'zod'

export const salesOrderStatuses = ['borrador', 'confirmada', 'enviada', 'entregada', 'anulada'] as const
export const paymentStatuses = ['pendiente', 'parcial', 'pagada'] as const

export const salesOrderItemSchema = z.object({
  productId: z.string().min(1, 'Seleccione un producto'),
  sku: z.string(),
  productName: z.string(),
  quantity: z.number().int().positive('La cantidad debe ser mayor a cero'),
  unitPrice: z.number().min(0, 'El precio no puede ser negativo'),
  discount: z.number().min(0, 'El descuento no puede ser negativo').max(100, 'El descuento no puede superar 100%'),
  subtotal: z.number().min(0),
})

export const salesOrderSchema = z.object({
  id: z.string(),
  orderNumber: z.string(),
  customerId: z.string().min(1, 'Seleccione un cliente'),
  customerName: z.string(),
  status: z.enum(salesOrderStatuses),
  paymentStatus: z.enum(paymentStatuses),
  issueDate: z.string().min(1, 'La fecha de emisión es requerida'),
  deliveryDate: z.string(),
  items: z.array(salesOrderItemSchema).min(1, 'Agregue al menos un producto'),
  subtotal: z.number().min(0),
  taxRate: z.number().min(0),
  tax: z.number().min(0),
  total: z.number().min(0),
  notes: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
})

export const salesOrderItemInputSchema = salesOrderItemSchema.pick({
  productId: true,
  quantity: true,
  unitPrice: true,
  discount: true,
})

export const salesOrderFormSchema = z.object({
  customerId: z.string().min(1, 'Seleccione un cliente'),
  issueDate: z.string().min(1, 'La fecha de emisión es requerida'),
  deliveryDate: z.string(),
  notes: z.string(),
  items: z.array(salesOrderItemInputSchema).min(1, 'Agregue al menos un producto'),
})

export type SalesOrderItem = z.infer<typeof salesOrderItemSchema>
export type SalesOrder = z.infer<typeof salesOrderSchema>
export type SalesOrderItemInput = z.infer<typeof salesOrderItemInputSchema>
export type SalesOrderFormValues = z.infer<typeof salesOrderFormSchema>
