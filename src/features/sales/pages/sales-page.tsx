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
import { listCustomers } from '../../customers/services/customers.service'
import { listProducts } from '../../warehouse/services/warehouse.service'
import { ConfirmDialog } from '../../../shared/components/confirm-dialog'
import { KpiCard } from '../../../shared/components/kpi-card'
import { PageHeader } from '../../../shared/components/page-header'
import { TableToolbar } from '../../../shared/components/table-toolbar'
import { formatCurrency } from '../../../shared/lib/formatters'
import type { SalesOrder, SalesOrderFormValues } from '../schemas/sales-order.schema'
import { paymentStatuses, salesOrderStatuses } from '../schemas/sales-order.schema'
import {
  cancelSalesOrder,
  confirmSalesOrder,
  createSalesOrder,
  deleteSalesOrder,
  listSalesOrders,
  updateSalesOrder,
} from '../services/sales.service'
import { SalesOrderDetailDrawer } from '../components/sales-order-detail-drawer'
import { SalesOrderFormDialog } from '../components/sales-order-form-dialog'
import { SalesOrdersTable } from '../components/sales-orders-table'

type Feedback = { message: string; severity: 'success' | 'error' } | null

const statusLabels: Record<string, string> = {
  borrador: 'Borrador',
  confirmada: 'Confirmada',
  enviada: 'Enviada',
  entregada: 'Entregada',
  anulada: 'Anulada',
}

const paymentLabels: Record<string, string> = {
  pendiente: 'Pendiente',
  parcial: 'Parcial',
  pagada: 'Pagada',
}

export function SalesPage() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('todos')
  const [paymentFilter, setPaymentFilter] = useState('todos')
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [formOpen, setFormOpen] = useState(false)
  const [editingOrder, setEditingOrder] = useState<SalesOrder | null>(null)
  const [detailOrder, setDetailOrder] = useState<SalesOrder | null>(null)
  const [orderToDelete, setOrderToDelete] = useState<SalesOrder | null>(null)
  const [orderToConfirm, setOrderToConfirm] = useState<SalesOrder | null>(null)
  const [orderToCancel, setOrderToCancel] = useState<SalesOrder | null>(null)
  const [feedback, setFeedback] = useState<Feedback>(null)

  const ordersQuery = useQuery({ queryKey: ['salesOrders'], queryFn: listSalesOrders })
  const customersQuery = useQuery({ queryKey: ['customers'], queryFn: listCustomers })
  const productsQuery = useQuery({ queryKey: ['products'], queryFn: listProducts })

  const invalidateSales = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['salesOrders'] }),
      queryClient.invalidateQueries({ queryKey: ['products'] }),
      queryClient.invalidateQueries({ queryKey: ['inventoryMovements'] }),
      queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
    ])
  }

  const notifyError = (error: unknown, fallback: string) => {
    setFeedback({ message: error instanceof Error ? error.message : fallback, severity: 'error' })
  }

  const saveMutation = useMutation({
    mutationFn: async ({ id, values }: { id?: string; values: SalesOrderFormValues }) => id ? updateSalesOrder(id, values) : createSalesOrder(values),
    onSuccess: async () => {
      await invalidateSales()
      setFormOpen(false)
      setEditingOrder(null)
      setFeedback({ message: 'Pedido guardado correctamente', severity: 'success' })
    },
    onError: (error) => notifyError(error, 'No fue posible guardar el pedido'),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteSalesOrder,
    onSuccess: async () => {
      await invalidateSales()
      setOrderToDelete(null)
      setFeedback({ message: 'Pedido eliminado correctamente', severity: 'success' })
    },
    onError: (error) => notifyError(error, 'No fue posible eliminar el pedido'),
  })

  const confirmMutation = useMutation({
    mutationFn: confirmSalesOrder,
    onSuccess: async () => {
      await invalidateSales()
      setOrderToConfirm(null)
      setFeedback({ message: 'Pedido confirmado y stock descontado', severity: 'success' })
    },
    onError: (error) => notifyError(error, 'No fue posible confirmar el pedido'),
  })

  const cancelMutation = useMutation({
    mutationFn: cancelSalesOrder,
    onSuccess: async () => {
      await invalidateSales()
      setOrderToCancel(null)
      setFeedback({ message: 'Pedido anulado correctamente', severity: 'success' })
    },
    onError: (error) => notifyError(error, 'No fue posible anular el pedido'),
  })

  const orders = useMemo(() => ordersQuery.data ?? [], [ordersQuery.data])
  const filteredOrders = useMemo(() => {
    const normalized = search.trim().toLowerCase()
    return orders.filter((order) => {
      const matchesSearch = !normalized || [order.orderNumber, order.customerName].some((value) => value.toLowerCase().includes(normalized))
      const matchesStatus = statusFilter === 'todos' || order.status === statusFilter
      const matchesPayment = paymentFilter === 'todos' || order.paymentStatus === paymentFilter
      return matchesSearch && matchesStatus && matchesPayment
    })
  }, [orders, search, statusFilter, paymentFilter])

  const currentMonth = new Date().getMonth()
  const currentYear = new Date().getFullYear()
  const monthlySales = orders
    .filter((order) => {
      const date = new Date(order.issueDate)
      return date.getMonth() === currentMonth && date.getFullYear() === currentYear && order.status !== 'anulada'
    })
    .reduce((total, order) => total + order.total, 0)
  const openOrders = orders.filter((order) => order.status === 'borrador' || order.status === 'confirmada' || order.status === 'enviada').length
  const pendingPayments = orders.filter((order) => order.paymentStatus !== 'pagada' && order.status !== 'anulada').length
  const validOrders = orders.filter((order) => order.status !== 'anulada')
  const averageTicket = validOrders.length ? validOrders.reduce((total, order) => total + order.total, 0) / validOrders.length : 0

  if (ordersQuery.isLoading || customersQuery.isLoading || productsQuery.isLoading) {
    return <Box sx={{ display: 'grid', gap: 2 }}><Skeleton height={70} /><Skeleton height={110} /><Skeleton height={460} /></Box>
  }

  if (ordersQuery.error || customersQuery.error || productsQuery.error) {
    return <Alert severity="error">No fue posible cargar el módulo de ventas.</Alert>
  }

  return (
    <Box>
      <PageHeader
        title="Ventas"
        subtitle="Gestión de pedidos, estados comerciales y validación de disponibilidad."
        actions={<Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => { setEditingOrder(null); setFormOpen(true) }}>Nuevo pedido</Button>}
      />

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', xl: 'repeat(4, 1fr)' }, gap: 2, mb: 3 }}>
        <KpiCard title="Ventas del mes" value={formatCurrency(monthlySales)} helper="Pedidos no anulados" />
        <KpiCard title="Pedidos abiertos" value={String(openOrders)} helper="Borrador, confirmados o enviados" />
        <KpiCard title="Pagos pendientes" value={String(pendingPayments)} helper="Incluye pagos parciales" />
        <KpiCard title="Ticket promedio" value={formatCurrency(averageTicket)} helper="Promedio de pedidos válidos" />
      </Box>

      <TableToolbar search={search} onSearchChange={(value) => { setSearch(value); setPage(0) }} placeholder="Buscar por pedido o cliente…">
        <TextField select label="Estado" value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(0) }} sx={{ minWidth: 160 }}>
          <MenuItem value="todos">Todos</MenuItem>
          {salesOrderStatuses.map((status) => <MenuItem key={status} value={status}>{statusLabels[status]}</MenuItem>)}
        </TextField>
        <TextField select label="Pago" value={paymentFilter} onChange={(event) => { setPaymentFilter(event.target.value); setPage(0) }} sx={{ minWidth: 150 }}>
          <MenuItem value="todos">Todos</MenuItem>
          {paymentStatuses.map((status) => <MenuItem key={status} value={status}>{paymentLabels[status]}</MenuItem>)}
        </TextField>
      </TableToolbar>

      <SalesOrdersTable
        orders={filteredOrders}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={setPage}
        onRowsPerPageChange={(rows) => { setRowsPerPage(rows); setPage(0) }}
        onView={setDetailOrder}
        onEdit={(order) => { setEditingOrder(order); setFormOpen(true) }}
        onDelete={setOrderToDelete}
        onConfirm={setOrderToConfirm}
        onCancel={setOrderToCancel}
      />

      {formOpen ? (
        <SalesOrderFormDialog
          key={editingOrder?.id ?? 'new-order'}
          open={formOpen}
          order={editingOrder}
          customers={customersQuery.data ?? []}
          products={productsQuery.data ?? []}
          submitting={saveMutation.isPending}
          onClose={() => { setFormOpen(false); setEditingOrder(null) }}
          onSubmit={async (values) => {
            await saveMutation.mutateAsync({ id: editingOrder?.id, values })
          }}
        />
      ) : null}

      <SalesOrderDetailDrawer order={detailOrder} onClose={() => setDetailOrder(null)} />

      <ConfirmDialog
        open={Boolean(orderToDelete)}
        title="Eliminar pedido"
        description={`Se eliminará ${orderToDelete?.orderNumber ?? 'el pedido seleccionado'} del registro local.`}
        confirmLabel="Eliminar"
        loading={deleteMutation.isPending}
        onClose={() => setOrderToDelete(null)}
        onConfirm={() => orderToDelete && deleteMutation.mutate(orderToDelete.id)}
      />
      <ConfirmDialog
        open={Boolean(orderToConfirm)}
        title="Confirmar pedido"
        description="Al confirmar se descontará el stock de los productos y se registrarán movimientos de salida."
        confirmLabel="Confirmar pedido"
        loading={confirmMutation.isPending}
        onClose={() => setOrderToConfirm(null)}
        onConfirm={() => orderToConfirm && confirmMutation.mutate(orderToConfirm.id)}
      />
      <ConfirmDialog
        open={Boolean(orderToCancel)}
        title="Anular pedido"
        description="Si el pedido ya descontó inventario, el stock será repuesto automáticamente."
        confirmLabel="Anular pedido"
        loading={cancelMutation.isPending}
        onClose={() => setOrderToCancel(null)}
        onConfirm={() => orderToCancel && cancelMutation.mutate(orderToCancel.id)}
      />

      <Snackbar open={Boolean(feedback)} autoHideDuration={4000} onClose={() => setFeedback(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        {feedback ? <Alert severity={feedback.severity} variant="filled" onClose={() => setFeedback(null)}>{feedback.message}</Alert> : undefined}
      </Snackbar>
    </Box>
  )
}
