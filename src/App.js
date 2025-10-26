import React, { useEffect } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { Box, Container, AppBar, Toolbar, Typography, CssBaseline } from '@mui/material';
import { Palette as PaletteIcon } from '@mui/icons-material';
import CanvasArea from './components/CanvasArea';
import Sidebar from './components/Sidebar';
import Controls from './components/Controls';
import { useDispatch } from 'react-redux';
import { deleteSelected, selectItem, undo, redo } from './store/shapesSlice';

const theme = createTheme({
  palette: {
    primary: {
      main: '#4f46e5',
    },
    secondary: {
      main: '#ec4899',
    },
    background: {
      default: '#fafafa',
    },
  },
  shape: {
    borderRadius: 12,
  },
});

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    const onKey = (e) => {
      if ((e.key === 'Delete' || e.key === 'Backspace') && e.target.tagName !== 'INPUT') {
        e.preventDefault();
        dispatch(deleteSelected());
      }
      if (e.key === 'Escape') {
        dispatch(selectItem(null));
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        dispatch(undo());
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault();
        dispatch(redo());
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dispatch]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box
        sx={{
          minHeight: '100vh',
          background: 'radial-gradient(1200px 600px at 20% 0%, #eef2ff 0%, rgba(238,242,255,0) 60%), radial-gradient(1000px 500px at 80% 20%, #f0f9ff 0%, rgba(240,249,255,0) 60%), linear-gradient(180deg, #fafafa, #ffffff)',
        }}
      >
        <AppBar position="static" elevation={0} sx={{ background: 'transparent', backdropFilter: 'blur(8px)' }}>
          <Toolbar>
            <PaletteIcon sx={{ mr: 1, color: 'primary.main' }} />
            <Typography variant="h6" component="h1" sx={{ flexGrow: 1, fontWeight: 700, color: 'text.primary' }}>
              Canvas Editor
            </Typography>
          </Toolbar>
        </AppBar>

        <Container maxWidth="xl" sx={{ py: 3 }}>
          <Box sx={{ mb: 2 }}>
            <Controls />
          </Box>
          
          <Box
            sx={{
              display: 'flex',
              gap: 2,
              flexDirection: { xs: 'column', md: 'row' },
              minHeight: { xs: 'auto', md: 'calc(100vh - 200px)' },
            }}
          >
            <Box sx={{ order: { xs: 2, md: 1 }, width: { xs: '100%', md: '280px' }, flexShrink: 0 }}>
              <Sidebar />
            </Box>
            <Box sx={{ order: { xs: 1, md: 2 }, flex: 1 }}>
              <CanvasArea />
            </Box>
          </Box>
        </Container>
      </Box>
    </ThemeProvider>
  );
}

export default App;
