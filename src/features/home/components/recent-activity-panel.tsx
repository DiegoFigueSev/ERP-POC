import Box from '@mui/material/Box'
import Divider from '@mui/material/Divider'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { StatusChip } from '../../../shared/components/status-chip'
import { formatCurrency, formatDate, formatDateTime } from '../../../shared/lib/formatters'
import type { DashboardSummary } from '../services/dashboard.service'

type RecentActivityPanelProps = {
  orders: DashboardSummary['recentOrders']
  movements: DashboardSummary['recentMovements']
  salesBars: DashboardSummary['monthlySalesBars']
}

export function RecentActivityPanel({ orders, movements, salesBars }: RecentActivityPanelProps) {
  const maxSale = Math.max(...salesBars.map((bar) => bar.total), 1)

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', xl: '1.4fr 1fr' }, gap: 2 }}>
      <Paper sx={{ p: 2.2 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>Pedidos recientes</Typography>
        <Box sx={{ display: 'grid', gap: 1.2 }}>
          {orders.map((order) => (
            <Box key={order.id} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="body2">{order.orderNumber} · {order.customerName}</Typography>
                <Typography variant="caption" color="text.secondary">{formatDate(order.issueDate)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.3 }}>
                <Typography variant="body2">{formatCurrency(order.total)}</Typography>
                <StatusChip status={order.status} />
              </Box>
            </Box>
          ))}
        </Box>
        <Divider sx={{ my: 2 }} />
        <Typography variant="h6" sx={{ mb: 1.5 }}>Ventas por mes</Typography>
        <Box sx={{ display: 'grid', gap: 1.1 }}>
          {salesBars.map((bar) => (
            <Box key={bar.month} sx={{ display: 'grid', gridTemplateColumns: '52px 1fr auto', alignItems: 'center', gap: 1 }}>
              <Typography variant="caption" color="text.secondary">{bar.month}</Typography>
              <Box sx={{ height: 8, bgcolor: 'rgba(83,159,229,0.12)', borderRadius: 4, overflow: 'hidden' }}>
                <Box sx={{ width: `${(bar.total / maxSale) * 100}%`, height: '100%', bgcolor: 'primary.main' }} />
              </Box>
              <Typography variant="caption">{formatCurrency(bar.total)}</Typography>
            </Box>
          ))}
        </Box>
      </Paper>
      <Paper sx={{ p: 2.2 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>Movimientos recientes</Typography>
        <Box sx={{ display: 'grid', gap: 1.4 }}>
          {movements.map((movement) => (
            <Box key={movement.id} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="body2" noWrap>{movement.productName}</Typography>
                <Typography variant="caption" color="text.secondary">{formatDateTime(movement.createdAt)}</Typography>
              </Box>
              <Box sx={{ textAlign: 'right' }}>
                <StatusChip status={movement.type} />
                <Typography variant="caption" color="text.secondary" sx={{ mt: 0.4, display: 'block' }}>
                  Cant. {movement.quantity}
                </Typography>
              </Box>
            </Box>
          ))}
        </Box>
      </Paper>
    </Box>
  )
}
