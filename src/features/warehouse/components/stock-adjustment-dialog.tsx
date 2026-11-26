import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useForm } from '@tanstack/react-form'
import { useState } from 'react'
import { firstZodError } from '../../../shared/lib/validation'
import type { Product, StockAdjustmentValues } from '../schemas/product.schema'
import { movementTypes, stockAdjustmentSchema } from '../schemas/product.schema'

type StockAdjustmentDialogProps = {
  open: boolean
  product: Product | null
  submitting: boolean
  onClose: () => void
  onSubmit: (values: StockAdjustmentValues) => Promise<void>
}

const typeLabels = {
  entrada: 'Entrada',
  salida: 'Salida',
  ajuste: 'Ajuste por conteo físico',
} as const

export function StockAdjustmentDialog({ open, product, submitting, onClose, onSubmit }: StockAdjustmentDialogProps) {
  const [error, setError] = useState('')
  const form = useForm({
    defaultValues: {
      type: 'entrada',
      quantity: 1,
      reason: '',
    } as StockAdjustmentValues,
    onSubmit: async ({ value }) => {
      setError('')
      const parsed = stockAdjustmentSchema.safeParse(value)
      if (!parsed.success) {
        setError(firstZodError(parsed.error))
        return
      }
      try {
        await onSubmit(parsed.data)
      } catch (submitError) {
        setError(submitError instanceof Error ? submitError.message : 'No fue posible ajustar el stock')
      }
    },
  })

  if (!product) return null

  return (
    <Dialog open={open} onClose={submitting ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Ajustar stock</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {product.name} · stock actual: <strong>{product.stock}</strong>
        </Typography>
        {error ? <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert> : null}
        <Box
          component="form"
          id="stock-adjustment-form"
          onSubmit={(event) => {
            event.preventDefault()
            event.stopPropagation()
            void form.handleSubmit()
          }}
          sx={{ display: 'grid', gap: 2 }}
        >
          <form.Field name="type">
            {(field) => (
              <TextField select label="Tipo de movimiento" value={field.state.value} onChange={(event) => field.handleChange(event.target.value as StockAdjustmentValues['type'])}>
                {movementTypes.map((type) => <MenuItem key={type} value={type}>{typeLabels[type]}</MenuItem>)}
              </TextField>
            )}
          </form.Field>
          <form.Field name="quantity">
            {(field) => (
              <TextField
                label="Cantidad"
                type="number"
                slotProps={{ htmlInput: { min: 0 } }}
                helperText="En ajuste, indique el stock físico final"
                value={field.state.value}
                onChange={(event) => field.handleChange(Number(event.target.value))}
              />
            )}
          </form.Field>
          <form.Field name="reason">
            {(field) => <TextField label="Motivo" required multiline minRows={2} value={field.state.value} onChange={(event) => field.handleChange(event.target.value)} />}
          </form.Field>
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} disabled={submitting}>Cancelar</Button>
        <Button type="submit" form="stock-adjustment-form" variant="contained" disabled={submitting}>
          {submitting ? 'Guardando…' : 'Registrar movimiento'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
