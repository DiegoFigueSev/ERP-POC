import Box from '@mui/material/Box'
import { Outlet } from '@tanstack/react-router'
import { SideNav, drawerWidth } from './side-nav'
import { TopBar } from './top-bar'

export function AppShell() {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <SideNav />
      <Box sx={{ flexGrow: 1, width: `calc(100% - ${drawerWidth}px)`, minWidth: 0 }}>
        <TopBar />
        <Box component="main" sx={{ p: { xs: 2, md: 3 }, maxWidth: 1680 }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  )
}
