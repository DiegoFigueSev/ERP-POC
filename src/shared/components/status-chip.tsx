import Chip from '@mui/material/Chip'
import type { ChipProps } from '@mui/material/Chip'

type StatusChipProps = {
  status: string
  label?: string
}

const statusConfig: Record<string, { label: string; color: ChipProps['color']; variant?: ChipProps['variant'] }> = {
  activo: { label: 'Activo', color: 'success' },
  inactivo: { label: 'Inactivo', color: 'default' },
  'en-stock': { label: 'En stock', color: 'success' },
  'bajo-stock': { label: 'Bajo stock', color: 'warning' },
  agotado: { label: 'Agotado', color: 'error' },
  borrador: { label: 'Borrador', color: 'default' },
  confirmada: { label: 'Confirmada', color: 'info' },
  enviada: { label: 'Enviada', color: 'warning' },
  entregada: { label: 'Entregada', color: 'success' },
  anulada: { label: 'Anulada', color: 'error' },
  pendiente: { label: 'Pendiente', color: 'warning' },
  parcial: { label: 'Parcial', color: 'info' },
  pagada: { label: 'Pagada', color: 'success' },
  entrada: { label: 'Entrada', color: 'success' },
  salida: { label: 'Salida', color: 'error' },
  ajuste: { label: 'Ajuste', color: 'info' },
}

export function StatusChip({ status, label }: StatusChipProps) {
  const config = statusConfig[status] ?? { label: status, color: 'default' as const }
  return <Chip size="small" color={config.color} variant={config.variant ?? 'filled'} label={label ?? config.label} />
}
