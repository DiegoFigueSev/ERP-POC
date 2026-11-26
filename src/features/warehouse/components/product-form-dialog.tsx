import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { useForm } from '@tanstack/react-form'
import { useState } from 'react'
import { firstZodError } from '../../../shared/lib/validation'
import type { Product, ProductFormValues } from '../schemas/product.schema'
import { productCategories, productFormSchema, productStatuses } from '../schemas/product.schema'

type ProductFormDialogProps = {
  open: boolean
  product?: Product | null
  submitting: boolean
  onClose: () => void
  onSubmit: (values: ProductFormValues) => Promise<void>
}

function defaultValues(product?: Product | null): ProductFormValues {
  if (product) {
    return {
      sku: product.sku,
      name: product.name,
      description: product.description,
      category: product.category,
      brand: product.brand,
      unit: product.unit,
      cost: product.cost,
      price: product.price,
      stock: product.stock,
      minStock: product.minStock,
      location: product.location,
      lotNumber: product.lotNumber,
      expiresAt: product.expiresAt,
      status: product.status,
    }
  }
  return {
    sku: '',
    name: '',
    description: '',
    category: 'Equipos médicos',
    brand: '',
    unit: 'unidad',
    cost: 0,
    price: 0,
    stock: 0,
    minStock: 0,
    location: '',
    lotNumber: '',
    expiresAt: '',
    status: 'activo',
  }
}

export function ProductFormDialog({ open, product, submitting, onClose, onSubmit }: ProductFormDialogProps) {
  const [error, setError] = useState('')
  const form = useForm({
    defaultValues: defaultValues(product),
    onSubmit: async ({ value }) => {
      setError('')
      const parsed = productFormSchema.safeParse(value)
      if (!parsed.success) {
        setError(firstZodError(parsed.error))
        return
      }
      try {
        await onSubmit(parsed.data)
      } catch (submitError) {
        setError(submitError instanceof Error ? submitError.message : 'No fue posible guardar el producto')
      }
    },
  })

  return (
    <Dialog open={open} onClose={submitting ? undefined : onClose} maxWidth="md" fullWidth>
      <DialogTitle>{product ? 'Editar producto' : 'Nuevo producto'}</DialogTitle>
      <DialogContent>
        {error ? <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert> : null}
        <Box
          component="form"
          id="product-form"
          onSubmit={(event) => {
            event.preventDefault()
            event.stopPropagation()
            void form.handleSubmit()
          }}
          sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2, mt: 1 }}
        >
          <form.Field name="sku">{(field) => <TextField label="SKU" required value={field.state.value} onBlur={field.handleBlur} onChange={(event) => field.handleChange(event.target.value)} />}</form.Field>
          <form.Field name="name">{(field) => <TextField label="Nombre" required value={field.state.value} onBlur={field.handleBlur} onChange={(event) => field.handleChange(event.target.value)} />}</form.Field>
          <form.Field name="category">
            {(field) => (
              <TextField select label="Categoría" value={field.state.value} onChange={(event) => field.handleChange(event.target.value as ProductFormValues['category'])}>
                {productCategories.map((category) => <MenuItem key={category} value={category}>{category}</MenuItem>)}
              </TextField>
            )}
          </form.Field>
          <form.Field name="brand">{(field) => <TextField label="Marca" required value={field.state.value} onChange={(event) => field.handleChange(event.target.value)} />}</form.Field>
          <form.Field name="unit">{(field) => <TextField label="Unidad" required value={field.state.value} onChange={(event) => field.handleChange(event.target.value)} />}</form.Field>
          <form.Field name="location">{(field) => <TextField label="Ubicación" required value={field.state.value} onChange={(event) => field.handleChange(event.target.value)} />}</form.Field>
          <form.Field name="cost">{(field) => <TextField label="Costo" type="number" slotProps={{ htmlInput: { min: 0, step: 0.01 } }} value={field.state.value} onChange={(event) => field.handleChange(Number(event.target.value))} />}</form.Field>
          <form.Field name="price">{(field) => <TextField label="Precio" type="number" slotProps={{ htmlInput: { min: 0, step: 0.01 } }} value={field.state.value} onChange={(event) => field.handleChange(Number(event.target.value))} />}</form.Field>
          <form.Field name="stock">{(field) => <TextField label="Stock actual" type="number" slotProps={{ htmlInput: { min: 0 } }} value={field.state.value} onChange={(event) => field.handleChange(Number(event.target.value))} />}</form.Field>
          <form.Field name="minStock">{(field) => <TextField label="Stock mínimo" type="number" slotProps={{ htmlInput: { min: 0 } }} value={field.state.value} onChange={(event) => field.handleChange(Number(event.target.value))} />}</form.Field>
          <form.Field name="lotNumber">{(field) => <TextField label="Lote" value={field.state.value} onChange={(event) => field.handleChange(event.target.value)} />}</form.Field>
          <form.Field name="expiresAt">{(field) => <TextField label="Vencimiento" type="date" slotProps={{ inputLabel: { shrink: true } }} value={field.state.value} onChange={(event) => field.handleChange(event.target.value)} />}</form.Field>
          <form.Field name="status">
            {(field) => (
              <TextField select label="Estado" value={field.state.value} onChange={(event) => field.handleChange(event.target.value as ProductFormValues['status'])}>
                {productStatuses.map((status) => <MenuItem key={status} value={status}>{status === 'activo' ? 'Activo' : 'Inactivo'}</MenuItem>)}
              </TextField>
            )}
          </form.Field>
          <Box sx={{ gridColumn: { md: '1 / -1' } }}>
            <form.Field name="description">{(field) => <TextField label="Descripción" multiline minRows={2} fullWidth value={field.state.value} onChange={(event) => field.handleChange(event.target.value)} />}</form.Field>
          </Box>
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} disabled={submitting}>Cancelar</Button>
        <Button type="submit" form="product-form" variant="contained" disabled={submitting}>
          {submitting ? 'Guardando…' : 'Guardar producto'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
