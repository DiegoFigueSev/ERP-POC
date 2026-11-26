import customersSeed from '../../../data/customers.json'
import inventoryMovementsSeed from '../../../data/inventory-movements.json'
import productsSeed from '../../../data/products.json'
import salesOrdersSeed from '../../../data/sales-orders.json'
import type { Customer } from '../../features/customers/schemas/customer.schema'
import type { SalesOrder } from '../../features/sales/schemas/sales-order.schema'
import type { InventoryMovement, Product } from '../../features/warehouse/schemas/product.schema'

type EntityMap = {
  products: Product
  inventoryMovements: InventoryMovement
  customers: Customer
  salesOrders: SalesOrder
}

export type EntityKey = keyof EntityMap

const storagePrefix = 'erp-poc:v1'

const seeds: { [K in EntityKey]: EntityMap[K][] } = {
  products: productsSeed as Product[],
  inventoryMovements: inventoryMovementsSeed as InventoryMovement[],
  customers: customersSeed as Customer[],
  salesOrders: salesOrdersSeed as SalesOrder[],
}

const cache = new Map<EntityKey, unknown[]>()

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

function storageKey(key: EntityKey) {
  return `${storagePrefix}:${key}`
}

export function listEntities<K extends EntityKey>(key: K): EntityMap[K][] {
  const cached = cache.get(key)
  if (cached) {
    return clone(cached) as EntityMap[K][]
  }

  const stored = window.localStorage.getItem(storageKey(key))
  if (stored) {
    try {
      const parsed = JSON.parse(stored) as EntityMap[K][]
      cache.set(key, parsed)
      return clone(parsed)
    } catch {
      window.localStorage.removeItem(storageKey(key))
    }
  }

  return clone(seeds[key])
}

export function saveEntities<K extends EntityKey>(key: K, entities: EntityMap[K][]) {
  const copy = clone(entities)
  cache.set(key, copy)
  window.localStorage.setItem(storageKey(key), JSON.stringify(copy))
}

export function resetMockData() {
  ;(Object.keys(seeds) as EntityKey[]).forEach((key) => {
    window.localStorage.removeItem(storageKey(key))
  })
  cache.clear()
}
