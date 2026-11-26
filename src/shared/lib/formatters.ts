export function formatCurrency(value: number) {
  return new Intl.NumberFormat('es-BO', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(value)
}

export function formatDate(value: string) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('es-BO', { dateStyle: 'medium' }).format(new Date(value))
}

export function formatDateTime(value: string) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('es-BO', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat('es-BO').format(value)
}

export function formatPercent(value: number) {
  return `${Math.round(value * 100)}%`
}
