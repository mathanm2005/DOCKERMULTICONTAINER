import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  CircularProgress,
  Chip,
  IconButton,
  Rating,
  List,
  ListItem,
  ListItemText,
  Divider,
  Snackbar,
  Alert
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Inventory,
  ShoppingCart,
  Star,
  Comment
} from '@mui/icons-material';
import axios from 'axios';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [buyDialog, setBuyDialog] = useState(false);
  const [feedbackDialog, setFeedbackDialog] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [feedbackList, setFeedbackList] = useState([]);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    stock_quantity: ''
  });
  const [buyData, setBuyData] = useState({
    quantity: 1,
    user_id: 1
  });
  const [feedbackData, setFeedbackData] = useState({
    rating: 5,
    comment: '',
    user_id: 1
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await axios.get('/api/products');
      setProducts(response.data);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        description: product.description,
        price: product.price,
        category: product.category,
        stock_quantity: product.stock_quantity
      });
    } else {
      setEditingProduct(null);
      setFormData({
        name: '',
        description: '',
        price: '',
        category: '',
        stock_quantity: ''
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingProduct(null);
    setFormData({
      name: '',
      description: '',
      price: '',
      category: '',
      stock_quantity: ''
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await axios.put(`/api/products/${editingProduct.id}`, formData);
      } else {
        await axios.post('/api/products', formData);
      }
      fetchProducts();
      handleCloseDialog();
    } catch (error) {
      console.error('Error saving product:', error);
    }
  };

  const handleDelete = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await axios.delete(`/api/products/${productId}`);
        fetchProducts();
      } catch (error) {
        console.error('Error deleting product:', error);
      }
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleBuyProduct = (product) => {
    setSelectedProduct(product);
    setBuyData({ quantity: 1, user_id: 1 });
    setBuyDialog(true);
  };

  const handleViewFeedback = async (product) => {
    setSelectedProduct(product);
    try {
      const response = await axios.get(`/api/products/${product.id}/feedback`);
      setFeedbackList(response.data);
      setFeedbackDialog(true);
    } catch (error) {
      console.error('Error fetching feedback:', error);
    }
  };

  const handleBuySubmit = async () => {
    try {
      const response = await axios.post(`/api/products/${selectedProduct.id}/buy`, buyData);
      setSnackbar({
        open: true,
        message: `Purchase successful! Total: $${response.data.total_price}`,
        severity: 'success'
      });
      setBuyDialog(false);
      fetchProducts(); // Refresh products to update stock
    } catch (error) {
      setSnackbar({
        open: true,
        message: error.response?.data?.error || 'Purchase failed',
        severity: 'error'
      });
    }
  };

  const handleFeedbackSubmit = async () => {
    try {
      await axios.post(`/api/products/${selectedProduct.id}/feedback`, feedbackData);
      setSnackbar({
        open: true,
        message: 'Feedback added successfully!',
        severity: 'success'
      });
      setFeedbackDialog(false);
      setFeedbackData({ rating: 5, comment: '', user_id: 1 });
      handleViewFeedback(selectedProduct); // Refresh feedback list
    } catch (error) {
      setSnackbar({
        open: true,
        message: error.response?.data?.error || 'Failed to add feedback',
        severity: 'error'
      });
    }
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
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          Products Management
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => handleOpenDialog()}
        >
          Add Product
        </Button>
      </Box>

      <Grid container spacing={3}>
        {products.map((product) => (
          <Grid item xs={12} sm={6} md={4} key={product.id}>
            <Card
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                transition: 'transform 0.2s',
                '&:hover': {
                  transform: 'translateY(-5px)',
                  boxShadow: 4
                }
              }}
            >
              <CardContent sx={{ flexGrow: 1 }}>
                <Box display="flex" alignItems="center" mb={2}>
                  <Inventory color="primary" sx={{ mr: 1 }} />
                  <Typography variant="h6" component="h2">
                    {product.name}
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary" paragraph>
                  {product.description}
                </Typography>
                <Box mb={2}>
                  <Chip
                    label={product.category || 'Uncategorized'}
                    size="small"
                    color="primary"
                    variant="outlined"
                  />
                </Box>
                <Typography variant="h6" color="primary">
                  ${product.price}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Stock: {product.stock_quantity}
                </Typography>
              </CardContent>
              <CardActions sx={{ flexDirection: 'column', gap: 1 }}>
                <Box display="flex" gap={1} width="100%">
                  <Button
                    variant="contained"
                    size="small"
                    startIcon={<ShoppingCart />}
                    onClick={() => handleBuyProduct(product)}
                    disabled={product.stock_quantity <= 0}
                    fullWidth
                  >
                    Buy Now
                  </Button>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<Comment />}
                    onClick={() => handleViewFeedback(product)}
                    fullWidth
                  >
                    Feedback
                  </Button>
                </Box>
                <Box display="flex" gap={1} width="100%">
                  <IconButton
                    size="small"
                    color="primary"
                    onClick={() => handleOpenDialog(product)}
                  >
                    <Edit />
                  </IconButton>
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => handleDelete(product.id)}
                  >
                    <Delete />
                  </IconButton>
                </Box>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingProduct ? 'Edit Product' : 'Add New Product'}
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <TextField
              autoFocus
              margin="dense"
              name="name"
              label="Product Name"
              type="text"
              fullWidth
              variant="outlined"
              value={formData.name}
              onChange={handleChange}
              required
              sx={{ mb: 2 }}
            />
            <TextField
              margin="dense"
              name="description"
              label="Description"
              type="text"
              fullWidth
              multiline
              rows={3}
              variant="outlined"
              value={formData.description}
              onChange={handleChange}
              sx={{ mb: 2 }}
            />
            <TextField
              margin="dense"
              name="price"
              label="Price"
              type="number"
              fullWidth
              variant="outlined"
              value={formData.price}
              onChange={handleChange}
              required
              inputProps={{ step: '0.01', min: '0' }}
              sx={{ mb: 2 }}
            />
            <TextField
              margin="dense"
              name="category"
              label="Category"
              type="text"
              fullWidth
              variant="outlined"
              value={formData.category}
              onChange={handleChange}
              sx={{ mb: 2 }}
            />
            <TextField
              margin="dense"
              name="stock_quantity"
              label="Stock Quantity"
              type="number"
              fullWidth
              variant="outlined"
              value={formData.stock_quantity}
              onChange={handleChange}
              inputProps={{ min: '0' }}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button type="submit" variant="contained">
              {editingProduct ? 'Update' : 'Create'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Buy Product Dialog */}
      <Dialog open={buyDialog} onClose={() => setBuyDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Buy Product - {selectedProduct?.name}</DialogTitle>
        <DialogContent>
          <Typography variant="body1" gutterBottom>
            <strong>Price:</strong> ${selectedProduct?.price}
          </Typography>
          <Typography variant="body1" gutterBottom>
            <strong>Available Stock:</strong> {selectedProduct?.stock_quantity}
          </Typography>
          <TextField
            margin="dense"
            label="Quantity"
            type="number"
            fullWidth
            variant="outlined"
            value={buyData.quantity}
            onChange={(e) => setBuyData({ ...buyData, quantity: parseInt(e.target.value) || 1 })}
            inputProps={{ min: 1, max: selectedProduct?.stock_quantity }}
            sx={{ mt: 2 }}
          />
          <Typography variant="h6" color="primary" sx={{ mt: 2 }}>
            Total: ${(selectedProduct?.price * buyData.quantity || 0).toFixed(2)}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBuyDialog(false)}>Cancel</Button>
          <Button onClick={handleBuySubmit} variant="contained" color="primary">
            Buy Now
          </Button>
        </DialogActions>
      </Dialog>

      {/* Feedback Dialog */}
      <Dialog open={feedbackDialog} onClose={() => setFeedbackDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Feedback - {selectedProduct?.name}</DialogTitle>
        <DialogContent>
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" gutterBottom>Add Your Feedback</Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Typography sx={{ mr: 2 }}>Rating:</Typography>
              <Rating
                value={feedbackData.rating}
                onChange={(e, newValue) => setFeedbackData({ ...feedbackData, rating: newValue })}
                size="large"
              />
            </Box>
            <TextField
              label="Comment"
              multiline
              rows={3}
              fullWidth
              variant="outlined"
              value={feedbackData.comment}
              onChange={(e) => setFeedbackData({ ...feedbackData, comment: e.target.value })}
              placeholder="Share your experience with this product..."
            />
            <Button onClick={handleFeedbackSubmit} variant="contained" sx={{ mt: 2 }}>
              Submit Feedback
            </Button>
          </Box>
          <Divider sx={{ my: 2 }} />
          <Typography variant="h6" gutterBottom>Customer Reviews</Typography>
          <List>
            {feedbackList.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No feedback yet. Be the first to review!
              </Typography>
            ) : (
              feedbackList.map((feedback) => (
                <ListItem key={feedback.id} alignItems="flex-start">
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="subtitle2">
                          {feedback.username || 'Anonymous'}
                        </Typography>
                        <Rating value={feedback.rating} size="small" readOnly />
                      </Box>
                    }
                    secondary={
                      <>
                        <Typography variant="body2">{feedback.comment}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(feedback.created_at).toLocaleDateString()}
                        </Typography>
                      </>
                    }
                  />
                </ListItem>
              ))
            )}
          </List>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setFeedbackDialog(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default Products;
