import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  TextField,
  Button,
  IconButton,
  Chip,
  Grid,
  Card,
  CardContent,
  CardActions,
  Divider,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Switch,
  FormControlLabel,
  Tooltip,
  useTheme,
  alpha,
  Snackbar,
  Alert,
  CircularProgress,
  Stack,
  MenuItem,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  QrCode as QrCodeIcon,
  ViewInAr as ViewInArIcon,
  RestaurantMenu as NutritionIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Star as StarIcon,
  LocalOffer as LocalOfferIcon,
  Restaurant as RestaurantIcon,
  AttachMoney as PriceIcon,
  QrCodeScanner as QrCodeScannerIcon,
  Download as DownloadIcon,
  Share as ShareIcon,
} from '@mui/icons-material';
import { styled, Theme } from '@mui/material/styles';
import { menu3DAPI } from '../services/api';

interface MenuItem {
  id: number;
  name: string;
  price: number;
  category: string;
  description: string;
  image_url: string;
  model_3d_url: string;
  model_type: string;
  ar_enabled: boolean;
  animation_enabled: boolean;
  ingredients_explosion_enabled: boolean;
  nutrition_info: string;
  preparation_time: number;
  chef_info: string;
  is_available: boolean;
  qr_code_url?: string;
  created_at?: string;
}

interface CategoryConfig {
  color: string;
  bgColor: string;
  icon: React.ElementType;
  label: string;
}

interface StatusConfig {
  color: string;
  bgColor: string;
  icon: React.ElementType;
  label: string;
}

// Fixed: Proper header with original colors
const StyledHeader = styled(Box)(({ theme }) => ({
  background: 'linear-gradient(135deg, #2563EB 0%, #06B6D4 100%)',
  padding: theme.spacing(4, 0),
  paddingTop: theme.spacing(6),
  borderRadius: theme.spacing(0, 0, 4, 4),
  boxShadow: '0 8px 32px rgba(37, 99, 235, 0.3)',
  marginBottom: theme.spacing(4),
}));

// Fixed: Search wrapper with proper styling
const SearchWrapper = styled(Paper)(({ theme }) => ({
  marginTop: '-30px',
  padding: theme.spacing(1.5),
  borderRadius: theme.spacing(2),
  boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
  marginBottom: theme.spacing(3),
  backgroundColor: '#FFFFFF',
}));

// Fixed: MenuCard with proper prop name
const MenuCard = styled(Card, {
  shouldForwardProp: (prop) => prop !== 'statusColor',
})<{ statusColor?: string }>(({ theme, statusColor }) => ({
  position: 'relative',
  overflow: 'hidden',
  transition: 'transform 0.2s, box-shadow 0.2s',
  borderRadius: '12px',
  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: theme.shadows[8],
  },
  '&::before': {
    content: '""',
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: statusColor || theme.palette.primary.main,
  },
}));

// Fixed: StatCard with proper prop name
const StatCard = styled(Paper, {
  shouldForwardProp: (prop) => prop !== 'bgColor',
})<{ bgColor?: string }>(({ bgColor }) => ({
  padding: '16px',
  textAlign: 'center',
  borderRadius: '16px',
  backgroundColor: bgColor || '#FFF',
  border: '1px solid #E5E7EB',
  transition: 'transform 0.2s, box-shadow 0.2s',
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
  },
}));

// Fixed: StatusChip with proper prop name and styling
const StatusChip = styled(Chip, {
  shouldForwardProp: (prop) => prop !== 'statusColor',
})<{ statusColor?: string }>(({ statusColor }) => ({
  backgroundColor: statusColor || '#6B7280',
  color: '#FFF',
  fontWeight: 600,
  '& .MuiChip-icon': {
    color: '#FFF',
  },
}));

const Menu3DManagementScreen: React.FC = () => {
  const theme = useTheme();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [qrDialogOpen, setQrDialogOpen] = useState(false);
  const [restaurantQrDialogOpen, setRestaurantQrDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  useEffect(() => {
    fetchMenuItems();
  }, []);

  const fetchMenuItems = async () => {
    try {
      setLoading(true);
      const data = await menu3DAPI.get3DMenuItems();
      setMenuItems(data);
    } catch (error) {
      console.error('Error fetching menu items:', error);
      setSnackbar({ open: true, message: 'Failed to load menu items', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item: MenuItem) => {
    setSelectedItem(item);
    setEditDialogOpen(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await menu3DAPI.delete3DMenuItem(id);
      setSnackbar({ open: true, message: 'Menu item deleted successfully', severity: 'success' });
      setDeleteDialogOpen(false);
      fetchMenuItems();
    } catch (error) {
      console.error('Error deleting menu item:', error);
      setSnackbar({ open: true, message: 'Failed to delete menu item', severity: 'error' });
    }
  };

  const handleSave = async (updatedItem: Partial<MenuItem>) => {
    if (!selectedItem) return;
    try {
      await menu3DAPI.update3DMenuItem(selectedItem.id, updatedItem);
      setSnackbar({ open: true, message: 'Menu item updated successfully', severity: 'success' });
      setEditDialogOpen(false);
      fetchMenuItems();
    } catch (error) {
      console.error('Error updating menu item:', error);
      setSnackbar({ open: true, message: 'Failed to update menu item', severity: 'error' });
    }
  };

  const handleGenerateQR = async (item: MenuItem) => {
    try {
      setSelectedItem(item);
      const response = await menu3DAPI.generateQRCode(item.id);
      // Update the selected item with the new QR code URL
      setSelectedItem({ ...item, qr_code_url: response.qr_code_url });
      setSnackbar({ open: true, message: 'QR code generated successfully', severity: 'success' });
      setQrDialogOpen(true);
    } catch (error) {
      console.error('Error generating QR code:', error);
      setSnackbar({ open: true, message: 'Failed to generate QR code', severity: 'error' });
    }
  };

  const handleGenerateRestaurantQR = async () => {
    try {
      const response = await menu3DAPI.generateRestaurantQRCode();
      setSelectedItem({ 
        id: 0, 
        name: 'Restaurant Menu', 
        price: 0, 
        category: '', 
        description: 'Scan to view our complete 3D menu', 
        image_url: '', 
        model_3d_url: '', 
        model_type: '', 
        ar_enabled: false, 
        animation_enabled: false, 
        ingredients_explosion_enabled: false, 
        nutrition_info: '', 
        preparation_time: 0, 
        chef_info: '', 
        is_available: true, 
        qr_code_url: response.qr_code_url 
      });
      setSnackbar({ open: true, message: 'Restaurant QR code generated successfully', severity: 'success' });
      setRestaurantQrDialogOpen(true);
    } catch (error) {
      console.error('Error generating restaurant QR code:', error);
      setSnackbar({ open: true, message: 'Failed to generate restaurant QR code', severity: 'error' });
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const menuStats = useMemo(() => ({
    total: menuItems.length,
    available: menuItems.filter(i => i.is_available).length,
    with3D: menuItems.filter(i => i.model_3d_url).length,
    arEnabled: menuItems.filter(i => i.ar_enabled).length,
  }), [menuItems]);

  const filteredItems = useMemo(() => {
    let filtered = [...menuItems];
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(item => 
        item.name.toLowerCase().includes(query) ||
        item.description?.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query)
      );
    }
    if (filterCategory !== 'all') {
      filtered = filtered.filter(item => item.category === filterCategory);
    }
    return filtered;
  }, [menuItems, searchQuery, filterCategory]);

  const getCategoryConfig = (category: string): CategoryConfig => {
    const configs: Record<string, CategoryConfig> = {
      'Dessert': { color: '#FF6B6B', bgColor: '#FEE2E2', icon: StarIcon, label: 'Dessert' },
      'Beverage': { color: '#4ECDC4', bgColor: '#D1FAE5', icon: NutritionIcon, label: 'Beverage' },
      'Main Course': { color: '#45B7D1', bgColor: '#DBEAFE', icon: RestaurantIcon, label: 'Main Course' },
      'Appetizer': { color: '#96CEB4', bgColor: '#E0E7FF', icon: LocalOfferIcon, label: 'Appetizer' },
      'Special': { color: '#F59E0B', bgColor: '#FEF3C7', icon: StarIcon, label: 'Special' },
    };
    return configs[category] || { color: '#6366F1', bgColor: '#E0E7FF', icon: RestaurantIcon, label: category };
  };

  const getStatusConfig = (isAvailable: boolean): StatusConfig => {
    if (isAvailable) {
      return { color: '#10B981', bgColor: '#D1FAE5', icon: CheckCircleIcon, label: 'Available' };
    }
    return { color: '#EF4444', bgColor: '#FEE2E2', icon: WarningIcon, label: 'Unavailable' };
  };

  const categories = ['all', ...new Set(menuItems.map(item => item.category))];

  if (loading) {
    return (
      <Box display="flex" flexDirection="column" justifyContent="center" alignItems="center" minHeight="400px" gap={3}>
        <CircularProgress size={60} thickness={4} />
        <Typography variant="h6" color="textSecondary">
          Loading 3D Menu Items...
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ bgcolor: '#F8FAFC', minHeight: '100vh' }}>
      <StyledHeader>
        <Container maxWidth="xl">
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box>
              <Typography variant="h4" sx={{ color: 'white', fontWeight: 700 }}>
                3D Menu Management
              </Typography>
              <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.9)', mt: 1 }}>
                Manage 3D models, AR experiences, and interactive menu items
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                variant="contained"
                startIcon={<QrCodeScannerIcon />}
                onClick={handleGenerateRestaurantQR}
                sx={{
                  bgcolor: 'white',
                  color: '#2563EB',
                  '&:hover': { 
                    bgcolor: 'rgba(255,255,255,0.9)',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 8px 24px rgba(255,255,255,0.3)',
                  },
                  fontWeight: 600,
                  px: 3,
                  py: 1.5,
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                }}
              >
                Restaurant QR Code
              </Button>
              <Button
                variant="contained"
                startIcon={<ViewInArIcon />}
                sx={{
                  bgcolor: 'white',
                  color: '#2563EB',
                  '&:hover': { 
                    bgcolor: 'rgba(255,255,255,0.9)',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 8px 24px rgba(255,255,255,0.3)',
                  },
                  fontWeight: 600,
                  px: 3,
                  py: 1.5,
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                }}
              >
                Add 3D Item
              </Button>
            </Box>
          </Box>
        </Container>
      </StyledHeader>

      <Container maxWidth="xl" sx={{ mt: -4 }}>
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard bgColor="#2563EB">
              <Typography variant="h6" sx={{ color: 'white', mb: 1 }}>Total Items</Typography>
              <Typography variant="h3" sx={{ color: 'white', fontWeight: 700 }}>
                {menuStats.total}
              </Typography>
            </StatCard>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard bgColor="#10B981">
              <Typography variant="h6" sx={{ color: 'white', mb: 1 }}>Available</Typography>
              <Typography variant="h3" sx={{ color: 'white', fontWeight: 700 }}>
                {menuStats.available}
              </Typography>
            </StatCard>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard bgColor="#8B5CF6">
              <Typography variant="h6" sx={{ color: 'white', mb: 1 }}>With 3D Models</Typography>
              <Typography variant="h3" sx={{ color: 'white', fontWeight: 700 }}>
                {menuStats.with3D}
              </Typography>
            </StatCard>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard bgColor="#F59E0B">
              <Typography variant="h6" sx={{ color: 'white', mb: 1 }}>AR Enabled</Typography>
              <Typography variant="h3" sx={{ color: 'white', fontWeight: 700 }}>
                {menuStats.arEnabled}
              </Typography>
            </StatCard>
          </Grid>
        </Grid>

        <SearchWrapper>
          <TextField
            fullWidth
            placeholder="Search menu items..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            size="small"
            InputProps={{
              startAdornment: <LocalOfferIcon sx={{ mr: 1, color: 'text.secondary' }} />
            }}
            sx={{ 
              '& .MuiOutlinedInput-root': { 
                borderRadius: 2,
                backgroundColor: '#F8FAFC',
              } 
            }}
          />
          <TextField
            select
            label="Category"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            size="small"
            sx={{ 
              minWidth: 150, 
              '& .MuiOutlinedInput-root': { 
                borderRadius: 2,
                backgroundColor: '#F8FAFC',
              } 
            }}
          >
            {categories.map(cat => (
              <MenuItem key={cat} value={cat}>
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </MenuItem>
            ))}
          </TextField>
          <Button
            variant="contained"
            startIcon={<ViewInArIcon />}
            sx={{
              bgcolor: '#2563EB',
              borderRadius: 2,
              px: 3,
              '&:hover': {
                bgcolor: '#1D4ED8',
              },
            }}
          >
            Filter
          </Button>
        </SearchWrapper>

        <Grid container spacing={3}>
          {filteredItems.map((item) => {
            const categoryConfig = getCategoryConfig(item.category);
            const statusConfig = getStatusConfig(item.is_available);
            const CategoryIcon = categoryConfig.icon;
            const StatusIcon = statusConfig.icon;

            return (
              <Grid item xs={12} sm={6} md={4} lg={3} key={item.id}>
                <MenuCard statusColor={statusConfig.color}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar 
                          sx={{ 
                            bgcolor: categoryConfig.bgColor, 
                            color: categoryConfig.color,
                            width: 48,
                            height: 48,
                          }}
                        >
                          <CategoryIcon />
                        </Avatar>
                        <Box>
                          <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            {item.name}
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                            <StatusChip
                              icon={<StatusIcon />}
                              label={statusConfig.label}
                              statusColor={statusConfig.color}
                              size="small"
                            />
                            <Chip
                              label={categoryConfig.label}
                              size="small"
                              sx={{ 
                                backgroundColor: categoryConfig.bgColor,
                                color: categoryConfig.color,
                                fontWeight: 600
                              }}
                            />
                          </Box>
                        </Box>
                      </Box>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <PriceIcon sx={{ fontSize: 16, color: '#9CA3AF' }} />
                      <Typography variant="body2" color="text.secondary">
                        ₹{item.price}
                      </Typography>
                    </Box>

                    {item.model_3d_url && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 1 }}>
                        <ViewInArIcon sx={{ fontSize: 16, color: '#6366F1' }} />
                        <Typography variant="caption" color="text.secondary">
                          3D Model Available
                        </Typography>
                      </Box>
                    )}

                    {item.ar_enabled && (
                      <Chip
                        icon={<ViewInArIcon />}
                        label="AR Enabled"
                        size="small"
                        sx={{ mt: 1, bgcolor: '#E0E7FF', color: '#6366F1' }}
                      />
                    )}

                    {item.created_at && (
                      <Box sx={{ mt: 1 }}>
                        <Typography variant="caption" color="text.secondary">
                          Added: {new Date(item.created_at).toLocaleDateString()}
                        </Typography>
                      </Box>
                    )}
                  </CardContent>
                  
                  <Divider />
                  
                  <CardActions sx={{ justifyContent: 'flex-end', gap: 1, px: 2, py: 1.5 }}>
                    <Tooltip title="Generate QR">
                      <IconButton 
                        size="small" 
                        onClick={() => handleGenerateQR(item)}
                        sx={{ 
                          color: '#4ECDC4',
                          '&:hover': {
                            bgcolor: alpha('#4ECDC4', 0.1),
                          }
                        }}
                      >
                        <QrCodeIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Edit">
                      <IconButton 
                        size="small" 
                        onClick={() => handleEdit(item)}
                        sx={{ 
                          color: categoryConfig.color,
                          '&:hover': {
                            bgcolor: alpha(categoryConfig.color, 0.1),
                          }
                        }}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton 
                        size="small" 
                        onClick={() => {
                          setSelectedItem(item);
                          setDeleteDialogOpen(true);
                        }}
                        sx={{ 
                          color: '#EF4444',
                          '&:hover': {
                            bgcolor: alpha('#EF4444', 0.1),
                          }
                        }}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </CardActions>
                </MenuCard>
              </Grid>
            );
          })}
        </Grid>
      </Container>

      {/* Dialogs remain the same with original colors */}
      <Dialog 
        open={editDialogOpen} 
        onClose={() => setEditDialogOpen(false)} 
        maxWidth="md" 
        fullWidth
        PaperProps={{
          sx: { borderRadius: 4, p: 2 }
        }}
      >
        <DialogTitle sx={{ 
          background: 'linear-gradient(135deg, #2563EB 0%, #06B6D4 100%)',
          color: 'white',
          borderRadius: '8px 8px 0 0',
          mx: -2,
          px: 3,
          py: 2
        }}>
          <Box display="flex" alignItems="center" gap={2}>
            <ViewInArIcon />
            <Typography variant="h6" fontWeight={600}>
              Edit 3D Menu Item
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          {selectedItem && (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="3D Model URL"
                  defaultValue={selectedItem.model_3d_url}
                  onChange={(e) => setSelectedItem({ ...selectedItem, model_3d_url: e.target.value })}
                  helperText="Enter the URL of the 3D model file (.glb, .gltf, .obj)"
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  select
                  label="Model Type"
                  defaultValue={selectedItem.model_type}
                  onChange={(e) => setSelectedItem({ ...selectedItem, model_type: e.target.value })}
                  SelectProps={{ native: true }}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                >
                  <option value="">None</option>
                  <option value="glb">GLB</option>
                  <option value="gltf">GLTF</option>
                  <option value="obj">OBJ</option>
                  <option value="fbx">FBX</option>
                </TextField>
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Preparation Time (minutes)"
                  type="number"
                  defaultValue={selectedItem.preparation_time}
                  onChange={(e) => setSelectedItem({ ...selectedItem, preparation_time: parseInt(e.target.value) })}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                />
              </Grid>
              <Grid item xs={12}>
                <Paper variant="outlined" sx={{ p: 2, borderRadius: 3, bgcolor: '#f8fafc' }}>
                  <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                    Feature Toggles
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={4}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={selectedItem.ar_enabled}
                            onChange={(e) => setSelectedItem({
                              ...selectedItem, ar_enabled: e.target.checked })}
                            color="primary"
                          />
                        }
                        label="AR View"
                      />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={selectedItem.animation_enabled}
                            onChange={(e) => setSelectedItem({ ...selectedItem, animation_enabled: e.target.checked })}
                            color="secondary"
                          />
                        }
                        label="Animation"
                      />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={selectedItem.ingredients_explosion_enabled}
                            onChange={(e) => setSelectedItem({ ...selectedItem, ingredients_explosion_enabled: e.target.checked })}
                            color="info"
                          />
                        }
                        label="Ingredients Explosion"
                      />
                    </Grid>
                  </Grid>
                </Paper>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Chef Info"
                  multiline
                  rows={2}
                  defaultValue={selectedItem.chef_info}
                  onChange={(e) => setSelectedItem({ ...selectedItem, chef_info: e.target.value })}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Nutrition Info"
                  multiline
                  rows={3}
                  defaultValue={selectedItem.nutrition_info}
                  onChange={(e) => setSelectedItem({ ...selectedItem, nutrition_info: e.target.value })}
                  helperText='Format: {"calories": "500", "protein": "25g", "carbs": "50g"}'
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                />
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button 
            onClick={() => setEditDialogOpen(false)}
            sx={{ borderRadius: 2 }}
          >
            Cancel
          </Button>
          <Button 
            onClick={() => selectedItem && handleSave(selectedItem)} 
            variant="contained"
            sx={{ 
              borderRadius: 2,
              background: 'linear-gradient(135deg, #2563EB 0%, #06B6D4 100%)',
              '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: '0 8px 24px rgba(37, 99, 235, 0.4)',
              },
              transition: 'all 0.3s ease'
            }}
          >
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog 
        open={qrDialogOpen} 
        onClose={() => setQrDialogOpen(false)}
        PaperProps={{
          sx: { borderRadius: 4, p: 2 }
        }}
      >
        <DialogTitle sx={{ 
          background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
          color: 'white',
          borderRadius: '8px 8px 0 0',
          mx: -2,
          px: 3,
          py: 2
        }}>
          <Box display="flex" alignItems="center" gap={2}>
            <QrCodeScannerIcon />
            <Typography variant="h6" fontWeight={600}>
              QR Code Generated
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ textAlign: 'center', py: 4 }}>
          {selectedItem && (
            <Box>
              <Typography variant="body1" gutterBottom>
                Scan this QR code to view <strong>{selectedItem.name}</strong> in 3D
              </Typography>
              {selectedItem.qr_code_url ? (
                <Box sx={{ 
                  p: 3, 
                  bgcolor: '#f8fafc', 
                  borderRadius: 3,
                  display: 'inline-block',
                  mx: 'auto',
                  mt: 2
                }}>
                  <img 
                    src={selectedItem.qr_code_url} 
                    alt="QR Code" 
                    style={{ maxWidth: 250, display: 'block' }} 
                  />
                </Box>
              ) : (
                <Box sx={{ p: 4, bgcolor: '#f8fafc', borderRadius: 3 }}>
                  <CircularProgress size={40} />
                  <Typography variant="body2" sx={{ mt: 2 }}>
                    Generating QR Code...
                  </Typography>
                </Box>
              )}
              <Typography variant="body2" color="textSecondary" sx={{ mt: 3, wordBreak: 'break-all' }}>
                URL: https://yourapp.com/menu/3d/{selectedItem.id}
              </Typography>
              <Stack direction="row" spacing={2} justifyContent="center" sx={{ mt: 3 }}>
                <Button
                  variant="outlined"
                  startIcon={<DownloadIcon />}
                  sx={{ borderRadius: 2 }}
                >
                  Download
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<ShareIcon />}
                  sx={{ borderRadius: 2 }}
                >
                  Share
                </Button>
              </Stack>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button 
            onClick={() => setQrDialogOpen(false)} 
            variant="contained"
            sx={{ 
              borderRadius: 2,
              background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
              '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: '0 8px 24px rgba(16, 185, 129, 0.4)',
              },
              transition: 'all 0.3s ease'
            }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog 
        open={restaurantQrDialogOpen} 
        onClose={() => setRestaurantQrDialogOpen(false)}
        PaperProps={{
          sx: { borderRadius: 4, p: 2 }
        }}
      >
        <DialogTitle sx={{ 
          background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)',
          color: 'white',
          borderRadius: '8px 8px 0 0',
          mx: -2,
          px: 3,
          py: 2
        }}>
          <Box display="flex" alignItems="center" gap={2}>
            <QrCodeScannerIcon />
            <Typography variant="h6" fontWeight={600}>
              Restaurant Menu QR Code
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ textAlign: 'center', py: 4 }}>
          {selectedItem && (
            <Box>
              <Typography variant="body1" gutterBottom>
                Scan this QR code to view our complete <strong>3D Menu</strong>
              </Typography>
              <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
                One QR code for the entire restaurant - customers can browse all menu items in 3D/AR
              </Typography>
              {selectedItem.qr_code_url ? (
                <Box sx={{ 
                  p: 3, 
                  bgcolor: '#f8fafc', 
                  borderRadius: 3,
                  display: 'inline-block',
                  mx: 'auto',
                  mt: 2
                }}>
                  <img 
                    src={selectedItem.qr_code_url} 
                    alt="Restaurant QR Code" 
                    style={{ maxWidth: 300, display: 'block' }} 
                  />
                </Box>
              ) : (
                <Box sx={{ p: 4, bgcolor: '#f8fafc', borderRadius: 3 }}>
                  <CircularProgress size={40} />
                  <Typography variant="body2" sx={{ mt: 2 }}>
                    Generating QR Code...
                  </Typography>
                </Box>
              )}
              <Typography variant="body2" color="textSecondary" sx={{ mt: 3, wordBreak: 'break-all' }}>
                URL: https://yourapp.com/ar-menu
              </Typography>
              <Stack direction="row" spacing={2} justifyContent="center" sx={{ mt: 3 }}>
                <Button
                  variant="outlined"
                  startIcon={<DownloadIcon />}
                  sx={{ borderRadius: 2 }}
                >
                  Download
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<ShareIcon />}
                  sx={{ borderRadius: 2 }}
                >
                  Share
                </Button>
              </Stack>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button 
            onClick={() => setRestaurantQrDialogOpen(false)} 
            variant="contained"
            sx={{ 
              borderRadius: 2,
              background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)',
              '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: '0 8px 24px rgba(139, 92, 246, 0.4)',
              },
              transition: 'all 0.3s ease'
            }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog 
        open={deleteDialogOpen} 
        onClose={() => setDeleteDialogOpen(false)}
        PaperProps={{
          sx: { borderRadius: 4, p: 2, maxWidth: 400 }
        }}
      >
        <DialogTitle sx={{ textAlign: 'center' }}>
          <Box sx={{ fontSize: 48, mb: 1 }}>🗑️</Box>
          <Typography variant="h6" fontWeight={700}>
            Delete Menu Item
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Typography textAlign="center" color="textSecondary">
            Are you sure you want to delete <strong>{selectedItem?.name}</strong>? 
            This action cannot be undone and will remove all 3D assets and AR configurations.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 1, justifyContent: 'center' }}>
          <Button 
            onClick={() => setDeleteDialogOpen(false)}
            variant="outlined"
            sx={{ borderRadius: 2 }}
          >
            Cancel
          </Button>
          <Button 
            onClick={() => selectedItem && handleDelete(selectedItem.id)} 
            variant="contained"
            color="error"
            sx={{ 
              borderRadius: 2,
              '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: '0 8px 24px rgba(239, 68, 68, 0.4)',
              },
              transition: 'all 0.3s ease'
            }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbar.severity}
          sx={{ 
            borderRadius: 3,
            boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
            '& .MuiAlert-icon': { fontSize: 24 }
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Menu3DManagementScreen;