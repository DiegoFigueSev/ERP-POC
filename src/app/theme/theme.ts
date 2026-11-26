import { createTheme } from '@mui/material/styles'

export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#539fe5',
      dark: '#2f79bd',
      light: '#85bef0',
      contrastText: '#08111f',
    },
    secondary: {
      main: '#8b98ad',
    },
    background: {
      default: '#0b1220',
      paper: '#111a2c',
    },
    text: {
      primary: '#e6edf5',
      secondary: '#9aa8bc',
    },
    divider: '#263449',
    success: { main: '#4caf7d' },
    warning: { main: '#d8a83f' },
    error: { main: '#e06c6c' },
    info: { main: '#539fe5' },
  },
  typography: {
    fontFamily: 'Roboto, Arial, sans-serif',
    h4: { fontSize: '1.55rem', fontWeight: 600 },
    h5: { fontSize: '1.25rem', fontWeight: 600 },
    h6: { fontSize: '1rem', fontWeight: 600 },
    subtitle1: { fontSize: '0.95rem', fontWeight: 600 },
    body2: { fontSize: '0.86rem' },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: { borderRadius: 8 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: '#0b1220',
          color: '#e6edf5',
        },
        '*::-webkit-scrollbar': { width: 10, height: 10 },
        '*::-webkit-scrollbar-thumb': { background: '#334156', borderRadius: 8 },
        '*::-webkit-scrollbar-track': { background: '#101827' },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          border: '1px solid #263449',
          boxShadow: 'none',
        },
      },
    },
    MuiButton: {
      defaultProps: { size: 'small' },
      styleOverrides: {
        root: {
          minHeight: 34,
          borderRadius: 6,
          boxShadow: 'none',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: '1px solid #263449',
          padding: '9px 12px',
          fontSize: '0.84rem',
        },
        head: {
          color: '#9aa8bc',
          fontWeight: 700,
          backgroundColor: '#131f33',
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          '&:hover': { backgroundColor: 'rgba(83, 159, 229, 0.055)' },
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: '#0d1728',
          borderRight: '1px solid #263449',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: '#0d1728',
          backgroundImage: 'none',
          borderBottom: '1px solid #263449',
          boxShadow: 'none',
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundColor: '#111a2c',
          border: '1px solid #334156',
        },
      },
    },
    MuiTextField: {
      defaultProps: { size: 'small' },
    },
    MuiSelect: {
      defaultProps: { size: 'small' },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600, borderRadius: 6 },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          margin: '2px 10px',
          '&.Mui-selected': {
            backgroundColor: 'rgba(83, 159, 229, 0.16)',
            borderLeft: '3px solid #539fe5',
          },
        },
      },
    },
  },
})
