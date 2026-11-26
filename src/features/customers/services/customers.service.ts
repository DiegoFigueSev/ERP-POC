import type { Customer, CustomerFormValues } from '../schemas/customer.schema'
import { customerFormSchema } from '../schemas/customer.schema'
import { createId, mockRequest, nowIso } from '../../../shared/lib/mock-api'
import { listEntities, saveEntities } from '../../../shared/lib/mock-database'

export async function listCustomers() {
  return mockRequest(() =>
    [...listEntities('customers')].sort((a, b) => a.businessName.localeCompare(b.businessName)),
  )
}

export async function createCustomer(values: CustomerFormValues) {
  return mockRequest(() => {
    const parsed = customerFormSchema.parse(values)
    const customers = listEntities('customers')
    if (customers.some((customer) => customer.taxId === parsed.taxId)) {
      throw new Error('Ya existe un cliente con ese documento fiscal')
    }
    const now = nowIso()
    const customer: Customer = {
      ...parsed,
      id: createId('cus'),
      lastPurchaseAt: '',
      createdAt: now,
      updatedAt: now,
    }
    saveEntities('customers', [customer, ...customers])
    return customer
  })
}

export async function updateCustomer(id: string, values: CustomerFormValues) {
  return mockRequest(() => {
    const parsed = customerFormSchema.parse(values)
    const customers = listEntities('customers')
    const index = customers.findIndex((customer) => customer.id === id)
    if (index < 0) throw new Error('Cliente no encontrado')
    if (customers.some((customer) => customer.id !== id && customer.taxId === parsed.taxId)) {
      throw new Error('Ya existe otro cliente con ese documento fiscal')
    }
    const updated: Customer = { ...customers[index], ...parsed, updatedAt: nowIso() }
    const next = [...customers]
    next[index] = updated
    saveEntities('customers', next)
    return updated
  })
}

export async function deleteCustomer(id: string) {
  return mockRequest(() => {
    const orders = listEntities('salesOrders')
    if (orders.some((order) => order.customerId === id && order.status !== 'anulada')) {
      throw new Error('No se puede eliminar: el cliente tiene pedidos asociados')
    }
    saveEntities('customers', listEntities('customers').filter((customer) => customer.id !== id))
  })
}
