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
import { listSalesOrders } from '../../sales/services/sales.service'
import { ConfirmDialog } from '../../../shared/components/confirm-dialog'
import { KpiCard } from '../../../shared/components/kpi-card'
import { PageHeader } from '../../../shared/components/page-header'
import { TableToolbar } from '../../../shared/components/table-toolbar'
import { formatCurrency } from '../../../shared/lib/formatters'
import type { Customer, CustomerFormValues } from '../schemas/customer.schema'
import { customerSegments, customerStatuses } from '../schemas/customer.schema'
import { createCustomer, deleteCustomer, listCustomers, updateCustomer } from '../services/customers.service'
import { CustomerDetailDrawer } from '../components/customer-detail-drawer'
import { CustomerFormDialog } from '../components/customer-form-dialog'
import { CustomersTable } from '../components/customers-table'

type Feedback = { message: string; severity: 'success' | 'error' } | null

const segmentLabels: Record<string, string> = {
  hospital: 'Hospital',
  clinica: 'Clínica',
  laboratorio: 'Laboratorio',
  distribuidor: 'Distribuidor',
}

export function CustomersPage() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [segmentFilter, setSegmentFilter] = useState('todos')
  const [statusFilter, setStatusFilter] = useState('todos')
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [formOpen, setFormOpen] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)
  const [detailCustomer, setDetailCustomer] = useState<Customer | null>(null)
  const [customerToDelete, setCustomerToDelete] = useState<Customer | null>(null)
  const [feedback, setFeedback] = useState<Feedback>(null)

  const customersQuery = useQuery({ queryKey: ['customers'], queryFn: listCustomers })
  const ordersQuery = useQuery({ queryKey: ['salesOrders'], queryFn: listSalesOrders })

  const invalidateCustomers = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['customers'] }),
      queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
    ])
  }

  const saveMutation = useMutation({
    mutationFn: async ({ id, values }: { id?: string; values: CustomerFormValues }) => id ? updateCustomer(id, values) : createCustomer(values),
    onSuccess: async () => {
      await invalidateCustomers()
      setFormOpen(false)
      setEditingCustomer(null)
      setFeedback({ message: 'Cliente guardado correctamente', severity: 'success' })
    },
    onError: (error) => setFeedback({ message: error instanceof Error ? error.message : 'No fue posible guardar', severity: 'error' }),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteCustomer,
    onSuccess: async () => {
      await invalidateCustomers()
      setCustomerToDelete(null)
      setFeedback({ message: 'Cliente eliminado correctamente', severity: 'success' })
    },
    onError: (error) => setFeedback({ message: error instanceof Error ? error.message : 'No fue posible eliminar', severity: 'error' }),
  })

  const customers = useMemo(() => customersQuery.data ?? [], [customersQuery.data])
  const filteredCustomers = useMemo(() => {
    const normalized = search.trim().toLowerCase()
    return customers.filter((customer) => {
      const matchesSearch = !normalized || [customer.code, customer.businessName, customer.contactName, customer.taxId, customer.city].some((value) => value.toLowerCase().includes(normalized))
      const matchesSegment = segmentFilter === 'todos' || customer.segment === segmentFilter
      const matchesStatus = statusFilter === 'todos' || customer.status === statusFilter
      return matchesSearch && matchesSegment && matchesStatus
    })
  }, [customers, search, segmentFilter, statusFilter])

  const activeCustomers = customers.filter((customer) => customer.status === 'activo').length
  const currentMonth = new Date().getMonth()
  const currentYear = new Date().getFullYear()
  const newCustomers = customers.filter((customer) => {
    const date = new Date(customer.createdAt)
    return date.getMonth() === currentMonth && date.getFullYear() === currentYear
  }).length
  const creditExposure = (ordersQuery.data ?? [])
    .filter((order) => order.paymentStatus !== 'pagada' && order.status !== 'anulada')
    .reduce((total, order) => total + order.total, 0)

  if (customersQuery.isLoading || ordersQuery.isLoading) {
    return <Box sx={{ display: 'grid', gap: 2 }}><Skeleton height={70} /><Skeleton height={110} /><Skeleton height={460} /></Box>
  }

  if (customersQuery.error || ordersQuery.error) {
    return <Alert severity="error">No fue posible cargar el módulo de clientes.</Alert>
  }

  return (
    <Box>
      <PageHeader
        title="Clientes"
        subtitle="Cartera comercial de hospitales, clínicas, laboratorios y distribuidores."
        actions={<Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => { setEditingCustomer(null); setFormOpen(true) }}>Nuevo cliente</Button>}
      />

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', xl: 'repeat(3, 1fr)' }, gap: 2, mb: 3 }}>
        <KpiCard title="Clientes activos" value={String(activeCustomers)} helper="Habilitados para operar" />
        <KpiCard title="Nuevos este mes" value={String(newCustomers)} helper="Altas registradas en el periodo" />
        <KpiCard title="Exposición pendiente" value={formatCurrency(creditExposure)} helper="Pedidos no anulados pendientes o parciales" />
      </Box>

      <TableToolbar search={search} onSearchChange={(value) => { setSearch(value); setPage(0) }} placeholder="Buscar por código, razón social, contacto o ciudad…">
        <TextField select label="Segmento" value={segmentFilter} onChange={(event) => { setSegmentFilter(event.target.value); setPage(0) }} sx={{ minWidth: 170 }}>
          <MenuItem value="todos">Todos</MenuItem>
          {customerSegments.map((segment) => <MenuItem key={segment} value={segment}>{segmentLabels[segment]}</MenuItem>)}
        </TextField>
        <TextField select label="Estado" value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(0) }} sx={{ minWidth: 140 }}>
          <MenuItem value="todos">Todos</MenuItem>
          {customerStatuses.map((status) => <MenuItem key={status} value={status}>{status === 'activo' ? 'Activo' : 'Inactivo'}</MenuItem>)}
        </TextField>
      </TableToolbar>

      <CustomersTable
        customers={filteredCustomers}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={setPage}
        onRowsPerPageChange={(rows) => { setRowsPerPage(rows); setPage(0) }}
        onView={setDetailCustomer}
        onEdit={(customer) => { setEditingCustomer(customer); setFormOpen(true) }}
        onDelete={setCustomerToDelete}
      />

      {formOpen ? (
        <CustomerFormDialog
          key={editingCustomer?.id ?? 'new-customer'}
          open={formOpen}
          customer={editingCustomer}
          submitting={saveMutation.isPending}
          onClose={() => { setFormOpen(false); setEditingCustomer(null) }}
          onSubmit={async (values) => {
            await saveMutation.mutateAsync({ id: editingCustomer?.id, values })
          }}
        />
      ) : null}

      <CustomerDetailDrawer
        customer={detailCustomer}
        orders={(ordersQuery.data ?? []).filter((order) => order.customerId === detailCustomer?.id)}
        onClose={() => setDetailCustomer(null)}
      />

      <ConfirmDialog
        open={Boolean(customerToDelete)}
        title="Eliminar cliente"
        description={`Se eliminará ${customerToDelete?.businessName ?? 'el cliente seleccionado'}. Solo es posible si no tiene pedidos activos asociados.`}
        confirmLabel="Eliminar"
        loading={deleteMutation.isPending}
        onClose={() => setCustomerToDelete(null)}
        onConfirm={() => customerToDelete && deleteMutation.mutate(customerToDelete.id)}
      />

      <Snackbar open={Boolean(feedback)} autoHideDuration={4000} onClose={() => setFeedback(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        {feedback ? <Alert severity={feedback.severity} variant="filled" onClose={() => setFeedback(null)}>{feedback.message}</Alert> : undefined}
      </Snackbar>
    </Box>
  )
}
