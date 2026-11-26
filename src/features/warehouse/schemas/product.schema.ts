import { z } from 'zod'

export const productCategories = ['Equipos médicos', 'Insumos', 'Instrumental', 'Repuestos'] as const
export const productStatuses = ['activo', 'inactivo'] as const
export const movementTypes = ['entrada', 'salida', 'ajuste'] as const

export const productSchema = z.object({
  id: z.string(),
  sku: z.string().min(3, 'El SKU debe tener al menos 3 caracteres'),
  name: z.string().min(3, 'El nombre es requerido'),
  description: z.string(),
  category: z.enum(productCategories),
  brand: z.string().min(2, 'La marca es requerida'),
  unit: z.string().min(1, 'La unidad es requerida'),
  cost: z.number().min(0, 'El costo no puede ser negativo'),
  price: z.number().min(0, 'El precio no puede ser negativo'),
  stock: z.number().int().min(0, 'El stock no puede ser negativo'),
  minStock: z.number().int().min(0, 'El stock mínimo no puede ser negativo'),
  location: z.string().min(1, 'La ubicación es requerida'),
  lotNumber: z.string(),
  expiresAt: z.string(),
  status: z.enum(productStatuses),
  createdAt: z.string(),
  updatedAt: z.string(),
})

export const productFormSchema = productSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
})

export const inventoryMovementSchema = z.object({
  id: z.string(),
  productId: z.string(),
  sku: z.string(),
  productName: z.string(),
  type: z.enum(movementTypes),
  quantity: z.number().int().min(0),
  reason: z.string().min(3, 'El motivo es requerido'),
  reference: z.string(),
  createdAt: z.string(),
  user: z.string(),
})

export const stockAdjustmentSchema = z.object({
  type: z.enum(movementTypes),
  quantity: z.number().int().min(0, 'La cantidad no puede ser negativa'),
  reason: z.string().min(3, 'El motivo es requerido'),
})

export type Product = z.infer<typeof productSchema>
export type ProductFormValues = z.infer<typeof productFormSchema>
export type InventoryMovement = z.infer<typeof inventoryMovementSchema>
export type StockAdjustmentValues = z.infer<typeof stockAdjustmentSchema>
