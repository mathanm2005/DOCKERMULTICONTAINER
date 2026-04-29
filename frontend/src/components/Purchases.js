import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Card,
  CardContent,
  Grid,
  Box,
  CircularProgress,
  Chip,
  List,
  ListItem,
  ListItemText,
  Divider,
  Paper
} from '@mui/material';
import {
  ShoppingCart,
  AttachMoney
} from '@mui/icons-material';
import axios from 'axios';

const Purchases = () => {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPurchases();
  }, []);

  const fetchPurchases = async () => {
    try {
      const response = await axios.get('/api/purchases/1'); // Default to user 1
      setPurchases(response.data);
    } catch (error) {
      console.error('Error fetching purchases:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Box display="flex" justifyContent="center" alignItems="center" height="400px">
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        My Purchases
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Purchase History
              </Typography>
              {purchases.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No purchases yet. Start shopping to see your purchase history!
                </Typography>
              ) : (
                <List>
                  {purchases.map((purchase, index) => (
                    <React.Fragment key={purchase.id}>
                      <ListItem alignItems="flex-start">
                        <ListItemText
                          primary={
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <Typography variant="subtitle1">
                                {purchase.product_name}
                              </Typography>
                              <Chip
                                label={`$${purchase.total_price}`}
                                color="primary"
                                size="small"
                              />
                            </Box>
                          }
                          secondary={
                            <>
                              <Typography variant="body2" color="text.secondary">
                                Quantity: {purchase.quantity} × ${purchase.product_price}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {formatDate(purchase.purchase_date)}
                              </Typography>
                            </>
                          }
                        />
                      </ListItem>
                      {index < purchases.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Purchase Summary
              </Typography>
              <Box mb={2}>
                <Typography variant="body2" color="text.secondary">
                  Total Purchases
                </Typography>
                <Typography variant="h5">
                  {purchases.length}
                </Typography>
              </Box>
              <Box mb={2}>
                <Typography variant="body2" color="text.secondary">
                  Total Spent
                </Typography>
                <Typography variant="h5" color="primary">
                  ${purchases.reduce((sum, p) => sum + (p.total_price || 0), 0).toFixed(2)}
                </Typography>
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Average Order Value
                </Typography>
                <Typography variant="h5">
                  ${purchases.length > 0 ? (purchases.reduce((sum, p) => sum + (p.total_price || 0), 0) / purchases.length).toFixed(2) : '0.00'}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Shopping Tips
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                Track your purchases to monitor spending patterns and make informed buying decisions.
                Leave feedback on products you've purchased to help other customers.
              </Typography>
              <Box display="flex" gap={2}>
                <Chip
                  icon={<ShoppingCart />}
                  label={`${purchases.length} Items Purchased`}
                  color="primary"
                  variant="outlined"
                />
                <Chip
                  icon={<AttachMoney />}
                  label={`$${purchases.reduce((sum, p) => sum + (p.total_price || 0), 0).toFixed(2)} Total Spent`}
                  color="success"
                  variant="outlined"
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Purchases;
