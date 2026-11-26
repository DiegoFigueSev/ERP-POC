import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import Skeleton from '@mui/material/Skeleton'
import Snackbar from '@mui/material/Snackbar'
import TextField from '@mui/material/TextField'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { ConfirmDialog } from '../../../shared/components/confirm-dialog'
import { KpiCard } from '../../../shared/components/kpi-card'
import { PageHeader } from '../../../shared/components/page-header'
import { TableToolbar } from '../../../shared/components/table-toolbar'
import { formatCurrency } from '../../../shared/lib/formatters'
import type { Product, ProductFormValues, StockAdjustmentValues } from '../schemas/product.schema'
import { productCategories } from '../schemas/product.schema'
import {
  adjustInventory,
  createProduct,
  deleteProduct,
  getStockStatus,
  listInventoryMovements,
  listProducts,
  updateProduct,
} from '../services/warehouse.service'
import { ProductDetailDrawer } from '../components/product-detail-drawer'
import { ProductFormDialog } from '../components/product-form-dialog'
import { ProductsTable } from '../components/products-table'
import { StockAdjustmentDialog } from '../components/stock-adjustment-dialog'

type Feedback = { message: string; severity: 'success' | 'error' } | null

export function WarehousePage() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('todas')
  const [stockFilter, setStockFilter] = useState('todos')
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [detailProduct, setDetailProduct] = useState<Product | null>(null)
  const [adjustProduct, setAdjustProduct] = useState<Product | null>(null)
  const [productToDelete, setProductToDelete] = useState<Product | null>(null)
  const [feedback, setFeedback] = useState<Feedback>(null)

  const productsQuery = useQuery({ queryKey: ['products'], queryFn: listProducts })
  const movementsQuery = useQuery({ queryKey: ['inventoryMovements'], queryFn: () => listInventoryMovements() })

  const invalidateInventory = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['products'] }),
      queryClient.invalidateQueries({ queryKey: ['inventoryMovements'] }),
      queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
    ])
  }

  const saveMutation = useMutation({
    mutationFn: async ({ id, values }: { id?: string; values: ProductFormValues }) =>
      id ? updateProduct(id, values) : createProduct(values),
    onSuccess: async () => {
      await invalidateInventory()
      setFormOpen(false)
      setEditingProduct(null)
      setFeedback({ message: 'Producto guardado correctamente', severity: 'success' })
    },
    onError: (error) => setFeedback({ message: error instanceof Error ? error.message : 'No fue posible guardar', severity: 'error' }),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteProduct,
    onSuccess: async () => {
      await invalidateInventory()
      setProductToDelete(null)
      setFeedback({ message: 'Producto eliminado correctamente', severity: 'success' })
    },
    onError: (error) => setFeedback({ message: error instanceof Error ? error.message : 'No fue posible eliminar', severity: 'error' }),
  })

  const adjustMutation = useMutation({
    mutationFn: async ({ productId, values }: { productId: string; values: StockAdjustmentValues }) => adjustInventory(productId, values),
    onSuccess: async () => {
      await invalidateInventory()
      setAdjustProduct(null)
      setFeedback({ message: 'Movimiento de inventario registrado', severity: 'success' })
    },
    onError: (error) => setFeedback({ message: error instanceof Error ? error.message : 'No fue posible ajustar stock', severity: 'error' }),
  })

  const products = useMemo(() => productsQuery.data ?? [], [productsQuery.data])
  const filteredProducts = useMemo(() => {
    const normalized = search.trim().toLowerCase()
    return products.filter((product) => {
      const matchesSearch = !normalized || [product.sku, product.name, product.brand, product.location].some((value) => value.toLowerCase().includes(normalized))
      const matchesCategory = category === 'todas' || product.category === category
      const matchesStock = stockFilter === 'todos' || getStockStatus(product) === stockFilter
      return matchesSearch && matchesCategory && matchesStock
    })
  }, [products, search, category, stockFilter])

  const inventoryValue = products.reduce((total, product) => total + product.cost * product.stock, 0)
  const lowStock = products.filter((product) => getStockStatus(product) === 'bajo-stock').length
  const outStock = products.filter((product) => getStockStatus(product) === 'agotado').length

  if (productsQuery.isLoading) {
    return <Box sx={{ display: 'grid', gap: 2 }}><Skeleton height={70} /><Skeleton height={110} /><Skeleton height={460} /></Box>
  }

  if (productsQuery.error) {
    return <Alert severity="error">No fue posible cargar el almacén.</Alert>
  }

  return (
    <Box>
      <PageHeader
        title="Almacén"
        subtitle="Control de productos médicos, existencias, ubicaciones y movimientos."
        actions={<Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => { setEditingProduct(null); setFormOpen(true) }}>Nuevo producto</Button>}
      />

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', xl: 'repeat(4, 1fr)' }, gap: 2, mb: 3 }}>
        <KpiCard title="Productos registrados" value={String(products.length)} helper="Catálogo total del almacén" />
        <KpiCard title="Valor de inventario" value={formatCurrency(inventoryValue)} helper="Valorizado al costo" />
        <KpiCard title="Bajo stock" value={String(lowStock)} helper="En o por debajo del mínimo" />
        <KpiCard title="Agotados" value={String(outStock)} helper="Sin unidades disponibles" />
      </Box>

      <TableToolbar search={search} onSearchChange={(value) => { setSearch(value); setPage(0) }} placeholder="Buscar por SKU, nombre, marca o ubicación…">
        <TextField select label="Categoría" value={category} onChange={(event) => { setCategory(event.target.value); setPage(0) }} sx={{ minWidth: 180 }}>
          <MenuItem value="todas">Todas</MenuItem>
          {productCategories.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}
        </TextField>
        <TextField select label="Stock" value={stockFilter} onChange={(event) => { setStockFilter(event.target.value); setPage(0) }} sx={{ minWidth: 160 }}>
          <MenuItem value="todos">Todos</MenuItem>
          <MenuItem value="en-stock">En stock</MenuItem>
          <MenuItem value="bajo-stock">Bajo stock</MenuItem>
          <MenuItem value="agotado">Agotado</MenuItem>
          <MenuItem value="inactivo">Inactivo</MenuItem>
        </TextField>
      </TableToolbar>

      <ProductsTable
        products={filteredProducts}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={setPage}
        onRowsPerPageChange={(rows) => { setRowsPerPage(rows); setPage(0) }}
        onView={setDetailProduct}
        onEdit={(product) => { setEditingProduct(product); setFormOpen(true) }}
        onAdjust={setAdjustProduct}
        onDelete={setProductToDelete}
      />

      {formOpen ? (
        <ProductFormDialog
          key={editingProduct?.id ?? 'new-product'}
          open={formOpen}
          product={editingProduct}
          submitting={saveMutation.isPending}
          onClose={() => { setFormOpen(false); setEditingProduct(null) }}
          onSubmit={async (values) => {
            await saveMutation.mutateAsync({ id: editingProduct?.id, values })
          }}
        />
      ) : null}

      {adjustProduct ? (
        <StockAdjustmentDialog
          key={adjustProduct.id}
          open={Boolean(adjustProduct)}
          product={adjustProduct}
          submitting={adjustMutation.isPending}
          onClose={() => setAdjustProduct(null)}
          onSubmit={async (values) => {
            await adjustMutation.mutateAsync({ productId: adjustProduct.id, values })
          }}
        />
      ) : null}

      <ProductDetailDrawer
        product={detailProduct}
        movements={(movementsQuery.data ?? []).filter((movement) => movement.productId === detailProduct?.id)}
        onClose={() => setDetailProduct(null)}
      />

      <ConfirmDialog
        open={Boolean(productToDelete)}
        title="Eliminar producto"
        description={`Se eliminará ${productToDelete?.name ?? 'el producto seleccionado'}. Esta acción solo es válida para productos sin pedidos asociados.`}
        confirmLabel="Eliminar"
        loading={deleteMutation.isPending}
        onClose={() => setProductToDelete(null)}
        onConfirm={() => productToDelete && deleteMutation.mutate(productToDelete.id)}
      />

      <Snackbar open={Boolean(feedback)} autoHideDuration={4000} onClose={() => setFeedback(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        {feedback ? <Alert severity={feedback.severity} variant="filled" onClose={() => setFeedback(null)}>{feedback.message}</Alert> : undefined}
      </Snackbar>
    </Box>
  )
}
