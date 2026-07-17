import { useState, useEffect, useMemo } from 'react';
import { 
  Search as SearchIcon, 
  Restaurant as RestaurantIcon, 
  Edit as EditIcon, 
  Delete as DeleteIcon, 
  Close as CloseIcon, 
  Add as AddIcon, 
  FilterList as FilterIcon 
} from '@mui/icons-material';
import { 
  Box, 
  Typography, 
  Container, 
  styled 
} from '@mui/material';
import { menuAPI } from '../services/api';
import '../styles/MenuManagement.css';

// Styled components for header
const StyledHeader = styled(Box)({
  background: 'linear-gradient(135deg, #2563EB 0%, #06B6D4 100%)',
  padding: '24px 0',
  marginBottom: '24px',
  borderRadius: '0 0 20px 20px',
  boxShadow: '0 4px 20px rgba(37, 99, 235, 0.3)',
});

const StyledStatBox = styled(Box)({
  textAlign: 'center',
  padding: '0 16px',
});

const StatDivider = styled(Box)({
  width: '1px',
  height: '40px',
  backgroundColor: 'rgba(255,255,255,0.3)',
});

const AddButton = styled('button')({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  padding: '10px 24px',
  background: 'linear-gradient(135deg, #2563EB 0%, #06B6D4 100%)',
  color: '#fff',
  border: 'none',
  borderRadius: '14px',
  fontSize: '15px',
  fontWeight: 600,
  cursor: 'pointer',
  boxShadow: '0 8px 20px rgba(37,99,235,0.35)',
  transition: 'all 0.3s ease',
  '&:hover': {
    background: 'linear-gradient(135deg, #1D4ED8 0%, #0891B2 100%)',
    transform: 'translateY(-3px)',
    boxShadow: '0 12px 28px rgba(37,99,235,0.45)',
  },
  '&:active': {
    transform: 'scale(0.98)',
  },
});

interface MenuItem {
  id: number;
  name: string;
  category: string;
  price: number;
  description: string;
  available: boolean;
  image_url?: string;
}

const MenuManagementScreen = () => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [formAvailable, setFormAvailable] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
    description: '',
    image_url: '',
  });

  useEffect(() => {
    fetchMenuItems();
  }, []);

  const fetchMenuItems = async () => {
    try {
      setLoading(true);
      const data = await menuAPI.getAll();
      console.log('Fetched menu items:', data);
      setMenuItems(data);
    } catch (error) {
      console.error('Error fetching menu items:', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = useMemo(() => {
    const uniqueCategories = Array.from(new Set(menuItems.map(item => item.category))).sort();
    return ['All', ...uniqueCategories];
  }, [menuItems]);

  const filteredItems = menuItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || item.category.toLowerCase() === selectedCategory.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  const formatCurrency = (amount: number) => {
    return `₹${amount.toLocaleString()}`;
  };

  const handleToggleAvailability = async (id: number) => {
    try {
      const item = menuItems.find(i => i.id === id);
      if (item) {
        await menuAPI.toggleAvailability(id, !item.available);
        setMenuItems(items => 
          items.map(i => 
            i.id === id ? { ...i, available: !i.available } : i
          )
        );
      }
    } catch (error) {
      console.error('Error toggling availability:', error);
      alert('Failed to update availability');
    }
  };

  const handleDeleteItem = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await menuAPI.delete(id);
        setMenuItems(items => items.filter(item => item.id !== id));
      } catch (error) {
        console.error('Error deleting item:', error);
        alert('Failed to delete item');
      }
    }
  };

  const handleEditItem = (item: MenuItem) => {
    setEditingItem(item);
    setFormAvailable(item.available);
    setFormData({
      name: item.name,
      category: item.category,
      price: item.price.toString(),
      description: item.description,
      image_url: item.image_url || '',
    });
    setShowAddModal(true);
  };

  const handleAddItem = () => {
    setEditingItem(null);
    setFormAvailable(true);
    setFormData({
      name: '',
      category: categories[1] || 'Main Course',
      price: '',
      description: '',
      image_url: '',
    });
    setShowAddModal(true);
  };

  const handleSaveItem = async (data: any) => {
    try {
      console.log('Saving item with data:', data);
      console.log('Editing item:', editingItem);
      
      if (editingItem) {
        console.log('Updating item ID:', editingItem.id);
        const response = await menuAPI.update(editingItem.id, data);
        console.log('Update response:', response);
      } else {
        console.log('Creating new item');
        const response = await menuAPI.create(data);
        console.log('Create response:', response);
      }
      await fetchMenuItems();
      setShowAddModal(false);
      setEditingItem(null);
    } catch (error: any) {
      console.error('Error saving item:', error);
      console.error('Error response:', error.response);
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message || 'Failed to save item';
      alert(errorMessage);
    }
  };

  const totalItems = menuItems.length;
  const availableItems = menuItems.filter(item => item.available).length;
  const totalRevenue = menuItems.reduce((sum, item) => sum + item.price, 0);

  if (loading) {
    return (
      <div className="menu-management-container">
        <StyledHeader>
          <Container maxWidth="xl">
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '200px' }}>
              <Box sx={{ textAlign: 'center' }}>
                <div className="loading-spinner"></div>
                <Typography sx={{ color: 'rgba(255,255,255,0.9)', mt: 2 }}>
                  Loading menu items...
                </Typography>
              </Box>
            </Box>
          </Container>
        </StyledHeader>
      </div>
    );
  }

  return (
    <div className="menu-management-container">
      {/* Header */}
      <StyledHeader>
        <Container maxWidth="xl">
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Typography variant="h4" sx={{ color: '#FFF', fontWeight: 700, mb: 0.5 }}>
                Menu Management
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                Manage and organize your menu items
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 3, alignItems: 'center', flexWrap: 'wrap' }}>
              <StyledStatBox>
                <Typography variant="h5" sx={{ color: '#FFF', fontWeight: 700 }}>
                  {totalItems}
                </Typography>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                  Total Items
                </Typography>
              </StyledStatBox>
              <StatDivider />
              <StyledStatBox>
                <Typography variant="h5" sx={{ color: '#FFF', fontWeight: 700 }}>
                  {availableItems}
                </Typography>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                  Available
                </Typography>
              </StyledStatBox>
              <StatDivider />
              <StyledStatBox>
                <Typography variant="h5" sx={{ color: '#FFF', fontWeight: 700 }}>
                  {formatCurrency(totalRevenue)}
                </Typography>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                  Total Value
                </Typography>
              </StyledStatBox>
              <AddButton onClick={handleAddItem}>
                <AddIcon /> Add Item
              </AddButton>
            </Box>
          </Box>
        </Container>
      </StyledHeader>

      {/* Search and Filter */}
      <Container maxWidth="xl" sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Box sx={{ flex: 1, minWidth: '280px', position: 'relative' }}>
            <Box sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              bgcolor: 'white', 
              borderRadius: '10px',
              padding: '8px 16px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
              transition: 'box-shadow 0.2s',
              '&:focus-within': {
                boxShadow: '0 0 0 3px rgba(37, 99, 235, 0.1)',
              }
            }}>
              <SearchIcon sx={{ color: '#9CA3AF', fontSize: 20 }} />
              <input
                type="text"
                className="search-input"
                placeholder="Search menu items..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  flex: 1,
                  border: 'none',
                  outline: 'none',
                  padding: '6px 12px',
                  fontSize: '14px',
                  color: '#111827',
                  background: 'transparent',
                }}
              />
              {searchTerm && (
                <button 
                  className="clear-search"
                  onClick={() => setSearchTerm('')}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    color: '#9CA3AF',
                    borderRadius: '4px',
                  }}
                >
                  <CloseIcon fontSize="small" />
                </button>
              )}
            </Box>
          </Box>
          
          <button 
            className="filter-toggle"
            onClick={() => setShowFilters(!showFilters)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 20px',
              background: 'white',
              border: '1px solid #E5E7EB',
              borderRadius: '10px',
              fontSize: '14px',
              fontWeight: '500',
              color: '#374151',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            <FilterIcon /> {showFilters ? 'Hide Filters' : 'Show Filters'}
          </button>
        </Box>
      </Container>

      {/* Category Filters */}
      {showFilters && (
        <Container maxWidth="xl" sx={{ mb: 3 }}>
          <Box sx={{ 
            display: 'flex', 
            gap: 1, 
            flexWrap: 'wrap',
            p: 2,
            bgcolor: 'white',
            borderRadius: '10px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
          }}>
            {categories.map(category => (
              <button
                key={category}
                className={`category-button ${selectedCategory === category ? 'active' : ''}`}
                onClick={() => setSelectedCategory(category)}
                style={{
                  padding: '6px 16px',
                  border: '1.5px solid #E5E7EB',
                  background: selectedCategory === category ? '#2563EB' : 'white',
                  borderRadius: '20px',
                  fontSize: '13px',
                  fontWeight: '500',
                  color: selectedCategory === category ? 'white' : '#6B7280',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                {category}
              </button>
            ))}
          </Box>
        </Container>
      )}

      {/* Menu Items Grid - Compact */}
      <Container maxWidth="xl">
        <Box className="menu-items-grid">
          {filteredItems.map(item => (
            <Box key={item.id} className={`menu-item-card ${!item.available ? 'unavailable' : ''}`}>
              <Box className="menu-item-image-compact">
                {item.image_url ? (
                  <img 
                    src={item.image_url} 
                    alt={item.name} 
                    className="item-image"
                    onLoad={() => console.log("Image loaded:", item.image_url)}
                    onError={(e) => {
                      console.error('Image failed to load:', item.image_url);
                      (e.target as HTMLImageElement).style.display = 'none';
                      // Show placeholder icon when image fails
                      const parent = (e.target as HTMLImageElement).parentElement;
                      if (parent && !parent.querySelector('.placeholder-icon')) {
                        const placeholder = document.createElement('span');
                        placeholder.className = 'placeholder-icon';
                        placeholder.innerHTML = '<svg class="MuiSvgIcon-root MuiSvgIcon-fontSizeMedium" focusable="false" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z"></path></svg>';
                        parent.appendChild(placeholder);
                      }
                    }}
                  />
                ) : (
                  <RestaurantIcon className="placeholder-icon" />
                )}
                <Box className="menu-item-badge">
                  <span className="category-badge">{item.category}</span>
                  {!item.available && <span className="status-badge unavailable-badge">Out of Stock</span>}
                  {item.available && <span className="status-badge available-badge">Available</span>}
                </Box>
              </Box>
              
              <Box className="menu-item-content-compact">
                <Box className="menu-item-header-compact">
                  <Box className="menu-item-info">
                    <h4 className="menu-item-name-compact">{item.name}</h4>
                    <p className="menu-item-description-compact">{item.description}</p>
                  </Box>
                  <span className="menu-item-price-compact">{formatCurrency(item.price)}</span>
                </Box>
                
                <Box className="menu-item-actions-compact">
                  <button 
                    className={`action-button toggle-btn ${item.available ? 'available' : 'unavailable'}`}
                    onClick={() => handleToggleAvailability(item.id)}
                    title={item.available ? 'Mark as Unavailable' : 'Mark as Available'}
                  >
                    {item.available ? '✓' : '✗'}
                  </button>
                  
                  <button 
                    className="action-button edit-btn"
                    onClick={() => handleEditItem(item)}
                    title="Edit item"
                  >
                    <EditIcon />
                  </button>
                  
                  <button 
                    className="action-button delete-btn"
                    onClick={() => handleDeleteItem(item.id)}
                    title="Delete item"
                  >
                    <DeleteIcon />
                  </button>
                </Box>
              </Box>
            </Box>
          ))}
        </Box>

        {filteredItems.length === 0 && (
          <Box className="empty-state">
            <RestaurantIcon className="empty-icon" />
            <h3>No menu items found</h3>
            <p>Try adjusting your search or filter criteria</p>
          </Box>
        )}
      </Container>

      {/* Add/Edit Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingItem ? 'Edit Menu Item' : 'Add New Menu Item'}</h2>
              <button className="close-button" onClick={() => {
                setShowAddModal(false);
                setFormAvailable(true);
              }}>
                <CloseIcon />
              </button>
            </div>
            
            <form className="menu-form" onSubmit={(e) => {
              e.preventDefault();
              const data = {
                name: formData.name,
                category: formData.category,
                price: parseFloat(formData.price),
                description: formData.description,
                image_url: formData.image_url || undefined,
                available: formAvailable,
              };
              handleSaveItem(data);
            }}>
              <div className="form-group">
                <label>Item Name</label>
                <input 
                  type="text" 
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="Enter item name" 
                  required 
                />
              </div>
          
              <div className="form-group">
                <label>Category</label>
                <select 
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                >
                  {categories.filter(cat => cat !== 'All').map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label>Price (₹)</label>
                <input 
                  type="number" 
                  value={formData.price}
                  onChange={(e) => setFormData({...formData, price: e.target.value})}
                  placeholder="Enter price" 
                  required 
                  min="0" 
                  step="0.01" 
                />
              </div>
              
              <div className="form-group">
                <label>Description</label>
                <textarea 
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Enter item description" 
                  rows={3} 
                />
              </div>
              
              <div className="form-group">
                <label>Image URL (optional)</label>
                <input 
                  type="text" 
                  value={formData.image_url}
                  onChange={(e) => setFormData({...formData, image_url: e.target.value})}
                  placeholder="Enter image URL" 
                />
              </div>
              
              <div className="form-group checkbox-group">
                <input 
                  type="checkbox" 
                  id="available"
                  checked={formAvailable}
                  onChange={(e) => setFormAvailable(e.target.checked)}
                />
                <label htmlFor="available">Available for ordering</label>
              </div>
              
              <div className="form-actions">
                <button type="button" className="cancel-button" onClick={() => {
                  setShowAddModal(false);
                  setFormAvailable(true);
                }}>
                  Cancel
                </button>
                <button type="submit" className="submit-button">
                  {editingItem ? 'Update Item' : 'Add Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MenuManagementScreen;
