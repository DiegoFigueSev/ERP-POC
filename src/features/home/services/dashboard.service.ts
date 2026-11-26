import { mockRequest } from '../../../shared/lib/mock-api'
import { listEntities } from '../../../shared/lib/mock-database'

export type DashboardSummary = {
  inventoryValue: number
  lowStockCount: number
  monthlySales: number
  activeCustomers: number
  lowStockProducts: Array<{
    id: string
    sku: string
    name: string
    stock: number
    minStock: number
  }>
  recentOrders: Array<{
    id: string
    orderNumber: string
    customerName: string
    status: string
    total: number
    issueDate: string
  }>
  recentMovements: Array<{
    id: string
    productName: string
    type: string
    quantity: number
    createdAt: string
  }>
  monthlySalesBars: Array<{ month: string; total: number }>
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  return mockRequest(() => {
    const products = listEntities('products')
    const customers = listEntities('customers')
    const orders = listEntities('salesOrders')
    const movements = listEntities('inventoryMovements')
    const currentMonth = new Date().getMonth()
    const currentYear = new Date().getFullYear()

    const monthlyOrders = orders.filter((order) => {
      const date = new Date(order.issueDate)
      return date.getMonth() === currentMonth && date.getFullYear() === currentYear && order.status !== 'anulada'
    })

    const bars = new Map<string, number>()
    orders
      .filter((order) => order.status !== 'anulada')
      .forEach((order) => {
        const date = new Date(order.issueDate)
        const key = date.toLocaleDateString('es-BO', { month: 'short' })
        bars.set(key, (bars.get(key) ?? 0) + order.total)
      })

    return {
      inventoryValue: products.reduce((total, product) => total + product.cost * product.stock, 0),
      lowStockCount: products.filter((product) => product.status === 'activo' && product.stock <= product.minStock).length,
      monthlySales: monthlyOrders.reduce((total, order) => total + order.total, 0),
      activeCustomers: customers.filter((customer) => customer.status === 'activo').length,
      lowStockProducts: products
        .filter((product) => product.status === 'activo' && product.stock <= product.minStock)
        .map(({ id, sku, name, stock, minStock }) => ({ id, sku, name, stock, minStock }))
        .slice(0, 6),
      recentOrders: [...orders]
        .sort((a, b) => b.issueDate.localeCompare(a.issueDate))
        .slice(0, 6)
        .map(({ id, orderNumber, customerName, status, total, issueDate }) => ({
          id,
          orderNumber,
          customerName,
          status,
          total,
          issueDate,
        })),
      recentMovements: [...movements]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 6)
        .map(({ id, productName, type, quantity, createdAt }) => ({ id, productName, type, quantity, createdAt })),
      monthlySalesBars: [...bars.entries()].map(([month, total]) => ({ month, total })),
    }
  })
}
