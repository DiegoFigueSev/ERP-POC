import type {
  InventoryMovement,
  Product,
  ProductFormValues,
  StockAdjustmentValues,
} from '../schemas/product.schema'
import { productFormSchema, stockAdjustmentSchema } from '../schemas/product.schema'
import { createId, mockRequest, nowIso } from '../../../shared/lib/mock-api'
import { listEntities, saveEntities } from '../../../shared/lib/mock-database'

function sortByName(products: Product[]) {
  return [...products].sort((a, b) => a.name.localeCompare(b.name))
}

export function getStockStatus(product: Product) {
  if (product.status === 'inactivo') return 'inactivo'
  if (product.stock === 0) return 'agotado'
  if (product.stock <= product.minStock) return 'bajo-stock'
  return 'en-stock'
}

export async function listProducts() {
  return mockRequest(() => sortByName(listEntities('products')))
}

export async function createProduct(values: ProductFormValues) {
  return mockRequest(() => {
    const parsed = productFormSchema.parse(values)
    const products = listEntities('products')
    if (products.some((product) => product.sku.toLowerCase() === parsed.sku.toLowerCase())) {
      throw new Error('Ya existe un producto con ese SKU')
    }
    const now = nowIso()
    const product: Product = {
      ...parsed,
      id: createId('prd'),
      createdAt: now,
      updatedAt: now,
    }
    saveEntities('products', [product, ...products])
    return product
  })
}

export async function updateProduct(id: string, values: ProductFormValues) {
  return mockRequest(() => {
    const parsed = productFormSchema.parse(values)
    const products = listEntities('products')
    const index = products.findIndex((product) => product.id === id)
    if (index < 0) throw new Error('Producto no encontrado')
    if (products.some((product) => product.id !== id && product.sku.toLowerCase() === parsed.sku.toLowerCase())) {
      throw new Error('Ya existe otro producto con ese SKU')
    }
    const updated: Product = {
      ...products[index],
      ...parsed,
      updatedAt: nowIso(),
    }
    const next = [...products]
    next[index] = updated
    saveEntities('products', next)
    return updated
  })
}

export async function deleteProduct(id: string) {
  return mockRequest(() => {
    const orders = listEntities('salesOrders')
    if (orders.some((order) => order.items.some((item) => item.productId === id))) {
      throw new Error('No se puede eliminar: el producto está asociado a pedidos')
    }
    const products = listEntities('products')
    saveEntities('products', products.filter((product) => product.id !== id))
    saveEntities(
      'inventoryMovements',
      listEntities('inventoryMovements').filter((movement) => movement.productId !== id),
    )
  })
}

export async function adjustInventory(productId: string, values: StockAdjustmentValues) {
  return mockRequest(() => {
    const parsed = stockAdjustmentSchema.parse(values)
    if ((parsed.type === 'entrada' || parsed.type === 'salida') && parsed.quantity === 0) {
      throw new Error('La cantidad debe ser mayor a cero')
    }
    const products = listEntities('products')
    const index = products.findIndex((product) => product.id === productId)
    if (index < 0) throw new Error('Producto no encontrado')
    const product = products[index]

    if (parsed.type === 'salida' && parsed.quantity > product.stock) {
      throw new Error('La salida supera el stock disponible')
    }

    const nextStock =
      parsed.type === 'entrada'
        ? product.stock + parsed.quantity
        : parsed.type === 'salida'
          ? product.stock - parsed.quantity
          : parsed.quantity

    const updated: Product = { ...product, stock: nextStock, updatedAt: nowIso() }
    const nextProducts = [...products]
    nextProducts[index] = updated
    saveEntities('products', nextProducts)

    const movement: InventoryMovement = {
      id: createId('mov'),
      productId: product.id,
      sku: product.sku,
      productName: product.name,
      type: parsed.type,
      quantity: parsed.quantity,
      reason: parsed.reason,
      reference: 'AJUSTE-MANUAL',
      createdAt: nowIso(),
      user: 'Usuario demo',
    }
    saveEntities('inventoryMovements', [movement, ...listEntities('inventoryMovements')])
    return { product: updated, movement }
  })
}

export async function listInventoryMovements(productId?: string) {
  return mockRequest(() => {
    const movements = listEntities('inventoryMovements')
    return movements
      .filter((movement) => !productId || movement.productId === productId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  })
}
