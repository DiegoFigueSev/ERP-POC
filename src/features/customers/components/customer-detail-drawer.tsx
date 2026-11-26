import Box from '@mui/material/Box'
import Divider from '@mui/material/Divider'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { DetailDrawer } from '../../../shared/components/detail-drawer'
import { StatusChip } from '../../../shared/components/status-chip'
import { formatCurrency, formatDate, formatDateTime } from '../../../shared/lib/formatters'
import type { SalesOrder } from '../../sales/schemas/sales-order.schema'
import type { Customer } from '../schemas/customer.schema'

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary">{label}</Typography>
      <Typography variant="body2">{value || '—'}</Typography>
    </Box>
  )
}

type CustomerDetailDrawerProps = {
  customer: Customer | null
  orders: SalesOrder[]
  onClose: () => void
}

export function CustomerDetailDrawer({ customer, orders, onClose }: CustomerDetailDrawerProps) {
  if (!customer) return null
  const pendingTotal = orders
    .filter((order) => order.paymentStatus !== 'pagada' && order.status !== 'anulada')
    .reduce((total, order) => total + order.total, 0)

  return (
    <DetailDrawer open={Boolean(customer)} onClose={onClose} title={customer.businessName} subtitle={`${customer.code} · ${customer.segment}`} width={560}>
      <Box sx={{ display: 'grid', gap: 2.2 }}>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <StatusChip status={customer.status} />
        </Box>
        <Paper variant="outlined" sx={{ p: 2, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
          <DetailItem label="Documento fiscal" value={customer.taxId} />
          <DetailItem label="Contacto" value={customer.contactName} />
          <DetailItem label="Email" value={customer.email} />
          <DetailItem label="Teléfono" value={customer.phone} />
          <DetailItem label="Dirección" value={customer.address} />
          <DetailItem label="Ciudad / país" value={`${customer.city}, ${customer.country}`} />
          <DetailItem label="Límite de crédito" value={formatCurrency(customer.creditLimit)} />
          <DetailItem label="Condiciones de pago" value={customer.paymentTerms} />
          <DetailItem label="Última compra" value={formatDateTime(customer.lastPurchaseAt)} />
          <DetailItem label="Cliente desde" value={formatDate(customer.createdAt)} />
        </Paper>
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography variant="caption" color="text.secondary">Saldo comercial pendiente</Typography>
          <Typography variant="h6" color={pendingTotal > 0 ? 'warning.main' : 'success.main'}>{formatCurrency(pendingTotal)}</Typography>
        </Paper>
        <Divider />
        <Box>
          <Typography variant="h6" sx={{ mb: 1.4 }}>Pedidos recientes</Typography>
          {orders.length === 0 ? (
            <Typography variant="body2" color="text.secondary">Este cliente no tiene pedidos registrados.</Typography>
          ) : (
            <Box sx={{ display: 'grid', gap: 1.2 }}>
              {orders.slice(0, 6).map((order) => (
                <Paper key={order.id} variant="outlined" sx={{ p: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
                  <Box>
                    <Typography variant="body2">{order.orderNumber}</Typography>
                    <Typography variant="caption" color="text.secondary">{formatDate(order.issueDate)}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="body2">{formatCurrency(order.total)}</Typography>
                    <StatusChip status={order.status} />
                  </Box>
                </Paper>
              ))}
            </Box>
          )}
        </Box>
      </Box>
    </DetailDrawer>
  )
}
