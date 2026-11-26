import Box from '@mui/material/Box'
import InputAdornment from '@mui/material/InputAdornment'
import TextField from '@mui/material/TextField'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import type { ReactNode } from 'react'

type TableToolbarProps = {
  search: string
  onSearchChange: (value: string) => void
  placeholder?: string
  children?: ReactNode
}

export function TableToolbar({ search, onSearchChange, placeholder = 'Buscar…', children }: TableToolbarProps) {
  return (
    <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap', mb: 2 }}>
      <TextField
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder={placeholder}
        sx={{ minWidth: { xs: '100%', sm: 320 } }}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchRoundedIcon fontSize="small" />
              </InputAdornment>
            ),
          },
        }}
      />
      {children}
    </Box>
  )
}
