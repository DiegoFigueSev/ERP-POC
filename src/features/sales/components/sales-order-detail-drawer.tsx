import Box from '@mui/material/Box'
import Divider from '@mui/material/Divider'
import Paper from '@mui/material/Paper'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import { DetailDrawer } from '../../../shared/components/detail-drawer'
import { StatusChip } from '../../../shared/components/status-chip'
import { formatCurrency, formatDate, formatDateTime } from '../../../shared/lib/formatters'
import type { SalesOrder } from '../schemas/sales-order.schema'

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary">{label}</Typography>
      <Typography variant="body2">{value || '—'}</Typography>
    </Box>
  )
}

export function SalesOrderDetailDrawer({ order, onClose }: { order: SalesOrder | null; onClose: () => void }) {
  if (!order) return null

  return (
    <DetailDrawer open={Boolean(order)} onClose={onClose} title={order.orderNumber} subtitle={order.customerName} width={620}>
      <Box sx={{ display: 'grid', gap: 2.2 }}>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <StatusChip status={order.status} />
          <StatusChip status={order.paymentStatus} />
        </Box>
        <Paper variant="outlined" sx={{ p: 2, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
          <DetailItem label="Emisión" value={formatDate(order.issueDate)} />
          <DetailItem label="Entrega estimada" value={formatDate(order.deliveryDate)} />
          <DetailItem label="Creado" value={formatDateTime(order.createdAt)} />
          <DetailItem label="Actualizado" value={formatDateTime(order.updatedAt)} />
        </Paper>
        <Box>
          <Typography variant="h6" sx={{ mb: 1.2 }}>Productos</Typography>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Producto</TableCell>
                <TableCell align="right">Cant.</TableCell>
                <TableCell align="right">Precio</TableCell>
                <TableCell align="right">Desc.</TableCell>
                <TableCell align="right">Subtotal</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {order.items.map((item) => (
                <TableRow key={`${item.productId}-${item.sku}`}>
                  <TableCell>
                    <Typography variant="body2">{item.productName}</Typography>
                    <Typography variant="caption" color="text.secondary">{item.sku}</Typography>
                  </TableCell>
                  <TableCell align="right">{item.quantity}</TableCell>
                  <TableCell align="right">{formatCurrency(item.unitPrice)}</TableCell>
                  <TableCell align="right">{item.discount}%</TableCell>
                  <TableCell align="right">{formatCurrency(item.subtotal)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
        <Divider />
        <Box sx={{ ml: 'auto', minWidth: 260, display: 'grid', gap: 0.8 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography color="text.secondary">Subtotal</Typography><Typography>{formatCurrency(order.subtotal)}</Typography></Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography color="text.secondary">Impuesto ({Math.round(order.taxRate * 100)}%)</Typography><Typography>{formatCurrency(order.tax)}</Typography></Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography variant="h6">Total</Typography><Typography variant="h6" color="primary.light">{formatCurrency(order.total)}</Typography></Box>
        </Box>
        {order.notes ? (
          <Box>
            <Typography variant="h6" sx={{ mb: 0.6 }}>Notas</Typography>
            <Typography variant="body2" color="text.secondary">{order.notes}</Typography>
          </Box>
        ) : null}
      </Box>
    </DetailDrawer>
  )
}
