import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import Paper from '@mui/material/Paper'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import { useForm } from '@tanstack/react-form'
import { useMemo, useState } from 'react'
import type { Customer } from '../../customers/schemas/customer.schema'
import type { Product } from '../../warehouse/schemas/product.schema'
import { firstZodError } from '../../../shared/lib/validation'
import { formatCurrency, formatPercent } from '../../../shared/lib/formatters'
import type { SalesOrder, SalesOrderFormValues, SalesOrderItemInput } from '../schemas/sales-order.schema'
import { salesOrderFormSchema } from '../schemas/sales-order.schema'
import { buildOrderLines, calculateTotals } from '../services/sales.service'

type SalesOrderFormDialogProps = {
  open: boolean
  order?: SalesOrder | null
  customers: Customer[]
  products: Product[]
  submitting: boolean
  onClose: () => void
  onSubmit: (values: SalesOrderFormValues) => Promise<void>
}

type HeaderValues = {
  customerId: string
  issueDate: string
  deliveryDate: string
  notes: string
}

function todayInputDate() {
  return new Date().toISOString().slice(0, 10)
}

function initialHeader(order?: SalesOrder | null): HeaderValues {
  return {
    customerId: order?.customerId ?? '',
    issueDate: order?.issueDate ?? todayInputDate(),
    deliveryDate: order?.deliveryDate ?? '',
    notes: order?.notes ?? '',
  }
}

function initialItems(order?: SalesOrder | null): SalesOrderItemInput[] {
  return order?.items.map(({ productId, quantity, unitPrice, discount }) => ({ productId, quantity, unitPrice, discount })) ?? []
}

export function SalesOrderFormDialog({ open, order, customers, products, submitting, onClose, onSubmit }: SalesOrderFormDialogProps) {
  const [error, setError] = useState('')
  const [items, setItems] = useState<SalesOrderItemInput[]>(() => initialItems(order))
  const activeProducts = products.filter((product) => product.status === 'activo')

  const form = useForm({
    defaultValues: initialHeader(order),
    onSubmit: async ({ value }) => {
      setError('')
      const payload = { ...value, items }
      const parsed = salesOrderFormSchema.safeParse(payload)
      if (!parsed.success) {
        setError(firstZodError(parsed.error))
        return
      }
      for (const item of parsed.data.items) {
        const product = products.find((candidate) => candidate.id === item.productId)
        if (product && item.quantity > product.stock) {
          setError(`${product.name}: solo hay ${product.stock} unidades disponibles`)
          return
        }
      }
      try {
        await onSubmit(parsed.data)
      } catch (submitError) {
        setError(submitError instanceof Error ? submitError.message : 'No fue posible guardar el pedido')
      }
    },
  })

  const previewLines = useMemo(() => {
    try {
      return buildOrderLines(items.filter((item) => item.productId), products)
    } catch {
      return []
    }
  }, [items, products])
  const totals = calculateTotals(previewLines)

  const updateItem = (index: number, patch: Partial<SalesOrderItemInput>) => {
    setItems((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item))
  }

  const addItem = () => {
    const candidate = activeProducts.find((product) => !items.some((item) => item.productId === product.id))
    if (!candidate) {
      setError('No hay más productos activos disponibles para agregar')
      return
    }
    setError('')
    setItems((current) => [...current, { productId: candidate.id, quantity: 1, unitPrice: candidate.price, discount: 0 }])
  }

  return (
    <Dialog open={open} onClose={submitting ? undefined : onClose} maxWidth="lg" fullWidth>
      <DialogTitle>{order ? `Editar ${order.orderNumber}` : 'Nuevo pedido de venta'}</DialogTitle>
      <DialogContent>
        {error ? <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert> : null}
        <Box
          component="form"
          id="sales-order-form"
          onSubmit={(event) => {
            event.preventDefault()
            event.stopPropagation()
            void form.handleSubmit()
          }}
          sx={{ display: 'grid', gap: 2.2, mt: 1 }}
        >
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '2fr 1fr 1fr' }, gap: 2 }}>
            <form.Field name="customerId">
              {(field) => (
                <TextField select label="Cliente" required value={field.state.value} onChange={(event) => field.handleChange(event.target.value)}>
                  {customers.filter((customer) => customer.status === 'activo').map((customer) => (
                    <MenuItem key={customer.id} value={customer.id}>{customer.businessName}</MenuItem>
                  ))}
                </TextField>
              )}
            </form.Field>
            <form.Field name="issueDate">{(field) => <TextField label="Fecha de emisión" type="date" slotProps={{ inputLabel: { shrink: true } }} value={field.state.value} onChange={(event) => field.handleChange(event.target.value)} />}</form.Field>
            <form.Field name="deliveryDate">{(field) => <TextField label="Fecha estimada de entrega" type="date" slotProps={{ inputLabel: { shrink: true } }} value={field.state.value} onChange={(event) => field.handleChange(event.target.value)} />}</form.Field>
          </Box>

          <Paper variant="outlined" sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">Líneas del pedido</Typography>
              <Button startIcon={<AddRoundedIcon />} variant="outlined" onClick={addItem}>Agregar producto</Button>
            </Box>
            {items.length === 0 ? (
              <Typography variant="body2" color="text.secondary">Agregue al menos un producto para crear el pedido.</Typography>
            ) : (
              <Box sx={{ display: 'grid', gap: 1.5 }}>
                {items.map((item, index) => {
                  const product = products.find((candidate) => candidate.id === item.productId)
                  return (
                    <Box key={`${item.productId}-${index}`} sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '2.5fr 0.7fr 1fr 0.8fr auto' }, gap: 1.2, alignItems: 'center' }}>
                      <TextField
                        select
                        label="Producto"
                        value={item.productId}
                        onChange={(event) => {
                          const nextProduct = products.find((candidate) => candidate.id === event.target.value)
                          updateItem(index, { productId: event.target.value, unitPrice: nextProduct?.price ?? item.unitPrice })
                        }}
                      >
                        {activeProducts.map((productOption) => (
                          <MenuItem key={productOption.id} value={productOption.id} disabled={items.some((line, lineIndex) => lineIndex !== index && line.productId === productOption.id)}>
                            {productOption.sku} · {productOption.name} · stock {productOption.stock}
                          </MenuItem>
                        ))}
                      </TextField>
                      <TextField label="Cantidad" type="number" slotProps={{ htmlInput: { min: 1 } }} value={item.quantity} onChange={(event) => updateItem(index, { quantity: Number(event.target.value) })} />
                      <TextField label="Precio" type="number" slotProps={{ htmlInput: { min: 0, step: 0.01 } }} value={item.unitPrice} onChange={(event) => updateItem(index, { unitPrice: Number(event.target.value) })} />
                      <TextField label="Desc. %" type="number" slotProps={{ htmlInput: { min: 0, max: 100 } }} value={item.discount} onChange={(event) => updateItem(index, { discount: Number(event.target.value) })} />
                      <IconButton color="error" onClick={() => setItems((current) => current.filter((_, itemIndex) => itemIndex !== index))}>
                        <DeleteOutlineRoundedIcon />
                      </IconButton>
                      {product && item.quantity > product.stock ? (
                        <Alert severity="warning" sx={{ gridColumn: '1 / -1' }}>Stock disponible: {product.stock}. El pedido no podrá guardarse con una cantidad mayor.</Alert>
                      ) : null}
                    </Box>
                  )
                })}
              </Box>
            )}
          </Paper>

          <form.Field name="notes">{(field) => <TextField label="Notas" multiline minRows={2} value={field.state.value} onChange={(event) => field.handleChange(event.target.value)} />}</form.Field>

          <Paper variant="outlined" sx={{ p: 2, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 2 }}>
            <Box><Typography variant="caption" color="text.secondary">Subtotal</Typography><Typography variant="h6">{formatCurrency(totals.subtotal)}</Typography></Box>
            <Box><Typography variant="caption" color="text.secondary">Impuesto</Typography><Typography variant="h6">{formatPercent(totals.taxRate)}</Typography></Box>
            <Box><Typography variant="caption" color="text.secondary">Monto impuesto</Typography><Typography variant="h6">{formatCurrency(totals.tax)}</Typography></Box>
            <Box><Typography variant="caption" color="text.secondary">Total</Typography><Typography variant="h6" color="primary.light">{formatCurrency(totals.total)}</Typography></Box>
          </Paper>
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} disabled={submitting}>Cancelar</Button>
        <Button type="submit" form="sales-order-form" variant="contained" disabled={submitting}>
          {submitting ? 'Guardando…' : 'Guardar pedido'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
