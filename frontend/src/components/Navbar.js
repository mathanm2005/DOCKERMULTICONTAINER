import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          E-Commerce Platform
        </Typography>
        <Box>
          <Button 
            color="inherit" 
            component={Link} 
            to="/dashboard"
            variant={isActive('/dashboard') ? 'outlined' : 'text'}
          >
            Dashboard
          </Button>
          <Button 
            color="inherit" 
            component={Link} 
            to="/products"
            variant={isActive('/products') ? 'outlined' : 'text'}
          >
            Products
          </Button>
          <Button 
            color="inherit" 
            component={Link} 
            to="/purchases"
            variant={isActive('/purchases') ? 'outlined' : 'text'}
          >
            My Purchases
          </Button>
          <Button 
            color="inherit" 
            component={Link} 
            to="/orders"
            variant={isActive('/orders') ? 'outlined' : 'text'}
          >
            Orders
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
