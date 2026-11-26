import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Skeleton from '@mui/material/Skeleton'
import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '../../../shared/components/page-header'
import { HomeKpis } from '../components/home-kpis'
import { LowStockPanel } from '../components/low-stock-panel'
import { ModuleShortcuts } from '../components/module-shortcuts'
import { RecentActivityPanel } from '../components/recent-activity-panel'
import { getDashboardSummary } from '../services/dashboard.service'

export function HomePage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['dashboard'],
    queryFn: getDashboardSummary,
  })

  if (isLoading) {
    return (
      <Box sx={{ display: 'grid', gap: 2 }}>
        <Skeleton variant="rounded" height={70} />
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 2 }}>
          {[1, 2, 3, 4].map((item) => <Skeleton key={item} variant="rounded" height={112} />)}
        </Box>
        <Skeleton variant="rounded" height={320} />
      </Box>
    )
  }

  if (error || !data) {
    return <Alert severity="error">No fue posible cargar el panel general.</Alert>
  }

  return (
    <Box sx={{ display: 'grid', gap: 3 }}>
      <PageHeader
        title="Panel general"
        subtitle="Resumen operativo de inventario, ventas y clientes para la importadora médica."
      />
      <HomeKpis summary={data} />
      <ModuleShortcuts />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', xl: '420px 1fr' }, gap: 2 }}>
        <LowStockPanel products={data.lowStockProducts} />
        <RecentActivityPanel orders={data.recentOrders} movements={data.recentMovements} salesBars={data.monthlySalesBars} />
      </Box>
    </Box>
  )
}
