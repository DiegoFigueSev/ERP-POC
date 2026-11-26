import type { Product } from '../../warehouse/schemas/product.schema'
import type {
  SalesOrder,
  SalesOrderFormValues,
  SalesOrderItem,
  SalesOrderItemInput,
} from '../schemas/sales-order.schema'
import { salesOrderFormSchema } from '../schemas/sales-order.schema'
import { createId, mockRequest, nowIso } from '../../../shared/lib/mock-api'
import { listEntities, saveEntities } from '../../../shared/lib/mock-database'

const defaultTaxRate = 0.13

function roundMoney(value: number) {
  return Math.round(value * 100) / 100
}

export function buildOrderLines(items: SalesOrderItemInput[], products: Product[]): SalesOrderItem[] {
  return items.map((item) => {
    const product = products.find((candidate) => candidate.id === item.productId)
    if (!product) throw new Error('Uno de los productos seleccionados no existe')
    return {
      ...item,
      sku: product.sku,
      productName: product.name,
      subtotal: roundMoney(item.quantity * item.unitPrice * (1 - item.discount / 100)),
    }
  })
}

export function calculateTotals(lines: SalesOrderItem[], taxRate = defaultTaxRate) {
  const subtotal = roundMoney(lines.reduce((total, item) => total + item.subtotal, 0))
  const tax = roundMoney(subtotal * taxRate)
  return { subtotal, taxRate, tax, total: roundMoney(subtotal + tax) }
}

function nextOrderNumber(orders: SalesOrder[]) {
  const max = orders.reduce((current, order) => {
    const number = Number(order.orderNumber.split('-').at(-1))
    return Number.isFinite(number) ? Math.max(current, number) : current
  }, 0)
  return `VTE-2026-${String(max + 1).padStart(4, '0')}`
}

function buildOrder(values: SalesOrderFormValues, existing?: SalesOrder): SalesOrder {
  const parsed = salesOrderFormSchema.parse(values)
  const customers = listEntities('customers')
  const customer = customers.find((candidate) => candidate.id === parsed.customerId)
  if (!customer) throw new Error('Cliente no encontrado')
  const products = listEntities('products')
  for (const item of parsed.items) {
    const product = products.find((candidate) => candidate.id === item.productId)
    if (product && item.quantity > product.stock) {
      throw new Error(`${product.name}: stock insuficiente (${product.stock} disponibles)`)
    }
  }
  const lines = buildOrderLines(parsed.items, products)
  const totals = calculateTotals(lines)
  const now = nowIso()

  return {
    id: existing?.id ?? createId('so'),
    orderNumber: existing?.orderNumber ?? nextOrderNumber(listEntities('salesOrders')),
    customerId: customer.id,
    customerName: customer.businessName,
    status: existing?.status ?? 'borrador',
    paymentStatus: existing?.paymentStatus ?? 'pendiente',
    issueDate: parsed.issueDate,
    deliveryDate: parsed.deliveryDate,
    items: lines,
    ...totals,
    notes: parsed.notes,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  }
}

export async function listSalesOrders() {
  return mockRequest(() =>
    [...listEntities('salesOrders')].sort((a, b) => b.issueDate.localeCompare(a.issueDate)),
  )
}

export async function createSalesOrder(values: SalesOrderFormValues) {
  return mockRequest(() => {
    const order = buildOrder(values)
    saveEntities('salesOrders', [order, ...listEntities('salesOrders')])
    return order
  })
}

export async function updateSalesOrder(id: string, values: SalesOrderFormValues) {
  return mockRequest(() => {
    const orders = listEntities('salesOrders')
    const index = orders.findIndex((order) => order.id === id)
    if (index < 0) throw new Error('Pedido no encontrado')
    if (orders[index].status !== 'borrador') {
      throw new Error('Solo los pedidos en borrador pueden editarse')
    }
    const updated = buildOrder(values, orders[index])
    const next = [...orders]
    next[index] = updated
    saveEntities('salesOrders', next)
    return updated
  })
}

export async function deleteSalesOrder(id: string) {
  return mockRequest(() => {
    const orders = listEntities('salesOrders')
    const order = orders.find((candidate) => candidate.id === id)
    if (!order) return
    if (order.status !== 'borrador' && order.status !== 'anulada') {
      throw new Error('Solo se pueden eliminar pedidos en borrador o anulados')
    }
    saveEntities('salesOrders', orders.filter((candidate) => candidate.id !== id))
  })
}

export async function confirmSalesOrder(id: string) {
  return mockRequest(() => {
    const orders = listEntities('salesOrders')
    const orderIndex = orders.findIndex((order) => order.id === id)
    if (orderIndex < 0) throw new Error('Pedido no encontrado')
    const order = orders[orderIndex]
    if (order.status !== 'borrador') throw new Error('Solo se pueden confirmar pedidos en borrador')

    const products = listEntities('products')
    for (const item of order.items) {
      const product = products.find((candidate) => candidate.id === item.productId)
      if (!product) throw new Error(`${item.productName}: producto no encontrado`)
      if (product.stock < item.quantity) {
        throw new Error(`${item.productName}: stock insuficiente (${product.stock} disponibles)`)
      }
    }

    const movements = listEntities('inventoryMovements')
    const now = nowIso()
    const nextProducts = products.map((product) => {
      const item = order.items.find((candidate) => candidate.productId === product.id)
      return item ? { ...product, stock: product.stock - item.quantity, updatedAt: now } : product
    })
    const nextMovements = [
      ...order.items.map((item) => {
        const product = products.find((candidate) => candidate.id === item.productId)!
        return {
          id: createId('mov'),
          productId: product.id,
          sku: product.sku,
          productName: product.name,
          type: 'salida' as const,
          quantity: item.quantity,
          reason: `Venta ${order.orderNumber}`,
          reference: order.orderNumber,
          createdAt: now,
          user: 'Usuario demo',
        }
      }),
      ...movements,
    ]

    const updated: SalesOrder = { ...order, status: 'confirmada', updatedAt: now }
    const nextOrders = [...orders]
    nextOrders[orderIndex] = updated
    saveEntities('products', nextProducts)
    saveEntities('inventoryMovements', nextMovements)
    saveEntities('salesOrders', nextOrders)
    return updated
  })
}

export async function cancelSalesOrder(id: string) {
  return mockRequest(() => {
    const orders = listEntities('salesOrders')
    const orderIndex = orders.findIndex((order) => order.id === id)
    if (orderIndex < 0) throw new Error('Pedido no encontrado')
    const order = orders[orderIndex]
    if (order.status === 'anulada') return order
    if (order.status === 'entregada') throw new Error('Un pedido entregado no puede anularse')

    const now = nowIso()
    const shouldRestore = order.status === 'confirmada' || order.status === 'enviada'
    if (shouldRestore) {
      const products = listEntities('products')
      const movements = listEntities('inventoryMovements')
      const nextProducts = products.map((product) => {
        const item = order.items.find((candidate) => candidate.productId === product.id)
        return item ? { ...product, stock: product.stock + item.quantity, updatedAt: now } : product
      })
      const nextMovements = [
        ...order.items.map((item) => {
          const product = products.find((candidate) => candidate.id === item.productId)
          return {
            id: createId('mov'),
            productId: item.productId,
            sku: item.sku,
            productName: item.productName,
            type: 'entrada' as const,
            quantity: item.quantity,
            reason: `Anulación ${order.orderNumber}`,
            reference: order.orderNumber,
            createdAt: now,
            user: product ? 'Usuario demo' : 'Sistema',
          }
        }),
        ...movements,
      ]
      saveEntities('products', nextProducts)
      saveEntities('inventoryMovements', nextMovements)
    }

    const updated: SalesOrder = { ...order, status: 'anulada', updatedAt: now }
    const nextOrders = [...orders]
    nextOrders[orderIndex] = updated
    saveEntities('salesOrders', nextOrders)
    return updated
  })
}
