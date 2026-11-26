import Box from '@mui/material/Box'
import Inventory2RoundedIcon from '@mui/icons-material/Inventory2Rounded'
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded'
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded'
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded'
import { formatCurrency, formatNumber } from '../../../shared/lib/formatters'
import { KpiCard } from '../../../shared/components/kpi-card'
import type { DashboardSummary } from '../services/dashboard.service'

export function HomeKpis({ summary }: { summary: DashboardSummary }) {
  const items = [
    {
      title: 'Valor de inventario',
      value: formatCurrency(summary.inventoryValue),
      helper: 'Valorizado al costo de importación',
      icon: <Inventory2RoundedIcon />,
    },
    {
      title: 'Productos bajo stock',
      value: formatNumber(summary.lowStockCount),
      helper: 'Requieren reposición o compra',
      icon: <WarningAmberRoundedIcon />,
    },
    {
      title: 'Ventas del mes',
      value: formatCurrency(summary.monthlySales),
      helper: 'Pedidos no anulados del periodo actual',
      icon: <ReceiptLongRoundedIcon />,
    },
    {
      title: 'Clientes activos',
      value: formatNumber(summary.activeCustomers),
      helper: 'Cartera habilitada para ventas',
      icon: <GroupsRoundedIcon />,
    },
  ]

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', xl: 'repeat(4, 1fr)' }, gap: 2 }}>
      {items.map((item) => <KpiCard key={item.title} {...item} />)}
    </Box>
  )
}
