import React, { useEffect, useState, useMemo } from 'react';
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
  Divider,
  LinearProgress,
  Avatar,
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  InputAdornment,
  Tooltip,
  useTheme,
  alpha,
  Slide,
  Snackbar,
  Alert,
  TablePagination,
  List,
  ListItem,
  ListItemText,
  Stack,
  CardActions,
} from '@mui/material';
import {
  Search as SearchIcon,
  Close as CloseIcon,
  Receipt as ReceiptIcon,
  Person as PersonIcon,
  CurrencyRupee as CurrencyRupeeIcon,
  PhoneAndroid as PhoneAndroidIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Pending as PendingIcon,
  Print as PrintIcon,
} from '@mui/icons-material';
import { styled, Theme } from '@mui/material/styles';
import { ordersAPI } from '../services/api';

// Type Definitions
interface OrderItem {
  item_name: string;
  quantity: number;
  price: number;
}

interface Order {
  id: number;
  total: number;
  payment_type: string;
  order_date: string;
  staff_name: string;
  item_count: number;
  status: string;
  items: OrderItem[];
}

interface DisplayOrder {
  id: string;
  items: string[];
  staff: string;
  amount: number;
  time: string;
  date: string;
  status: string;
  originalOrder: Order;
  searchText: string;
}

interface StatusConfig {
  color: string;
  bgColor: string;
  icon: React.ElementType;
  label: string;
}

interface PaymentConfig {
  icon: React.ElementType;
  color: string;
  label: string;
}

interface SnackbarState {
  open: boolean;
  message: string;
  severity: 'success' | 'error' | 'info' | 'warning';
}

// Styled Components with proper typing
const StyledHeader = styled(Box)(({ theme }: { theme: Theme }) => ({
  background: 'linear-gradient(135deg, #2563EB 0%, #06B6D4 100%)',
  padding: theme.spacing(4, 0),
  paddingTop: theme.spacing(6),
  borderRadius: theme.spacing(0, 0, 4, 4),
  boxShadow: '0 8px 32px rgba(37, 99, 235, 0.3)',
  marginBottom: theme.spacing(4),
}));

const SearchWrapper = styled(Paper)(({ theme }: { theme: Theme }) => ({
  marginTop: '-30px',
  padding: theme.spacing(1),
  borderRadius: theme.spacing(2),
  boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
  marginBottom: theme.spacing(3),
}));

const OrderCard = styled(Card, {
  shouldForwardProp: (prop) => prop !== 'statuscolor',
})<{ statuscolor?: string }>(({ theme, statuscolor }) => ({
  position: 'relative',
  transition: 'transform 0.2s, box-shadow 0.2s',
  cursor: 'pointer',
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
    backgroundColor: statuscolor || theme.palette.primary.main,
  },
}));

const StatusChip = styled(Chip, {
  shouldForwardProp: (prop) => prop !== 'statuscolor',
})<{ statuscolor?: string }>(({ statuscolor }) => ({
  backgroundColor: statuscolor || '#6B7280',
  color: '#FFF',
  fontWeight: 600,
  '& .MuiChip-icon': {
    color: '#FFF',
  },
}));

// Helper functions with proper typing
const getStatusConfig = (status: string): StatusConfig => {
  const statusMap: Record<string, StatusConfig> = {
    'pending': { color: '#F59E0B', bgColor: '#FEF3C7', icon: PendingIcon, label: 'Pending' },
    'completed': { color: '#10B981', bgColor: '#DCFCE7', icon: CheckCircleIcon, label: 'Completed' },
    'cancelled': { color: '#EF4444', bgColor: '#FEE2E2', icon: CancelIcon, label: 'Cancelled' },
  };
  return statusMap[status.toLowerCase()] || statusMap['pending'];
};

const getPaymentConfig = (paymentType: string): PaymentConfig => {
  const paymentMap: Record<string, PaymentConfig> = {
    'cash': { icon: CurrencyRupeeIcon, color: '#10B981', label: 'Cash' },
    'upi': { icon: PhoneAndroidIcon, color: '#3B82F6', label: 'UPI' },
  };
  return paymentMap[paymentType.toLowerCase()] || paymentMap['cash'];
};

const OrdersScreen: React.FC = () => {
  const theme = useTheme();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [dateFilter, setDateFilter] = useState<string>('All Time');
  const [staffFilter, setStaffFilter] = useState<string>('All Staff');
  const [staffList, setStaffList] = useState<string[]>([]);
  const [monthFilter, setMonthFilter] = useState<string>('');
  const [showMonthPicker, setShowMonthPicker] = useState<boolean>(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showOrderModal, setShowOrderModal] = useState<boolean>(false);
  const [updatingStatus, setUpdatingStatus] = useState<boolean>(false);
  const [snackbar, setSnackbar] = useState<SnackbarState>({ open: false, message: '', severity: 'success' });
  const [page, setPage] = useState<number>(0);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);

  // Fetch orders
  const fetchOrders = async (): Promise<void> => {
    try {
      setLoading(true);
      const response = await ordersAPI.getAll();
      const ordersData = Array.isArray(response) ? response : (response?.orders || response?.data || []);
      setOrders(ordersData);
      // Extract unique staff names from orders
      const uniqueStaffNames = [...new Set(ordersData.map((order: Order) => order.staff_name).filter(Boolean))] as string[];
      setStaffList(uniqueStaffNames);
    } catch (error) {
      console.error('Error fetching orders:', error);
      setOrders([]);
      setSnackbar({ open: true, message: 'Failed to load orders', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Transform orders to display format
  const displayOrders: DisplayOrder[] = useMemo(() => {
    return orders.map((order: Order) => {
      const orderDate = new Date(order.order_date);
      const items = order.items ? order.items.map((item: OrderItem) => `${item.quantity}x ${item.item_name}`) : [];
      const id = `ORD-${order.id.toString().padStart(6, '0')}`;
      const staff = order.staff_name || 'Unknown';
      
      return {
        id,
        items: items.length > 0 ? items : [`${order.item_count} items`],
        staff,
        amount: order.total,
        time: orderDate.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true
        }),
        date: orderDate.toLocaleDateString('en-US', { 
          weekday: 'short', 
          month: 'short', 
          day: 'numeric' 
        }),
        status: order.status,
        originalOrder: order,
        searchText: `${id} ${staff} ${items.join(' ')}`.toLowerCase()
      };
    }).sort((a, b) => new Date(b.originalOrder.order_date).getTime() - new Date(a.originalOrder.order_date).getTime());
  }, [orders]);

  // Filter orders
  const filteredOrders: DisplayOrder[] = useMemo(() => {
    let filtered = [...displayOrders];

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (dateFilter === 'Today') {
      filtered = filtered.filter((order: DisplayOrder) => {
        const orderDate = new Date(order.originalOrder.order_date);
        orderDate.setHours(0, 0, 0, 0);
        return orderDate.getTime() === today.getTime();
      });
    } else if (dateFilter === 'This Week') {
      const weekAgo = new Date(today);
      weekAgo.setDate(weekAgo.getDate() - 7);
      filtered = filtered.filter((order: DisplayOrder) => {
        const orderDate = new Date(order.originalOrder.order_date);
        return orderDate >= weekAgo;
      });
    } else if (dateFilter === 'This Month') {
      const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      filtered = filtered.filter((order: DisplayOrder) => {
        const orderDate = new Date(order.originalOrder.order_date);
        return orderDate >= firstDayOfMonth;
      });
    } else if (dateFilter === 'Custom Month' && monthFilter) {
      const [year, month] = monthFilter.split('-').map(Number);
      const firstDayOfMonth = new Date(year, month - 1, 1);
      const lastDayOfMonth = new Date(year, month, 0);
      filtered = filtered.filter((order: DisplayOrder) => {
        const orderDate = new Date(order.originalOrder.order_date);
        return orderDate >= firstDayOfMonth && orderDate <= lastDayOfMonth;
      });
    }

    if (staffFilter !== 'All Staff') {
      filtered = filtered.filter((order: DisplayOrder) => order.staff === staffFilter);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((order: DisplayOrder) => order.searchText.includes(query));
    }

    return filtered;
  }, [displayOrders, dateFilter, staffFilter, searchQuery, monthFilter]);

  const totalOrders: number = filteredOrders.length;
  const totalAmount: number = filteredOrders.reduce((sum: number, order: DisplayOrder) => sum + order.amount, 0);

  const updateOrderStatus = async (orderId: number, status: string): Promise<void> => {
    try {
      setUpdatingStatus(true);
      await ordersAPI.updateStatus(orderId, status);
      await fetchOrders();
      setSnackbar({ open: true, message: 'Order status updated successfully', severity: 'success' });
      setShowOrderModal(false);
    } catch (error) {
      console.error('Error updating order status:', error);
      setSnackbar({ open: true, message: 'Failed to update order status', severity: 'error' });
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleOrderClick = (order: DisplayOrder): void => {
    setSelectedOrder(order.originalOrder);
    setShowOrderModal(true);
  };

  const handleChangePage = (_event: React.MouseEvent<HTMLButtonElement> | null, newPage: number): void => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>): void => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const dateFilters: string[] = ['Today', 'This Week', 'This Month', 'Custom Month', 'All Time'];

  // Get paginated data
  const paginatedOrders: DisplayOrder[] = filteredOrders.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  return (
    <Box sx={{ bgcolor: '#F9FAFB', minHeight: '100vh', pb: 4 }}>
      {/* Header */}
      <StyledHeader>
        <Container maxWidth="xl">
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box>
              <Typography variant="h4" sx={{ color: '#FFF', fontWeight: 700, mb: 0.5 }}>
                Orders
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                Manage and track all orders
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 3, alignItems: 'center' }}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h5" sx={{ color: '#FFF', fontWeight: 700 }}>
                  {totalOrders}
                </Typography>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                  Orders
                </Typography>
              </Box>
              <Box sx={{ width: 1, height: 40, bgcolor: 'rgba(255,255,255,0.3)' }} />
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h5" sx={{ color: '#FFF', fontWeight: 700 }}>
                  ₹{totalAmount.toLocaleString()}
                </Typography>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                  Revenue
                </Typography>
              </Box>
            </Box>
          </Box>
        </Container>
      </StyledHeader>

      <Container maxWidth="xl">
        {/* Search Bar */}
        <SearchWrapper elevation={2}>
          <SearchIcon sx={{ color: '#9CA3AF', ml: 1 }} />
          <TextField
            fullWidth
            placeholder="Search by order ID, staff, or items..."
            variant="standard"
            value={searchQuery}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
            InputProps={{ disableUnderline: true }}
            sx={{ mx: 1 }}
          />
          {searchQuery && (
            <IconButton size="small" onClick={() => setSearchQuery('')}>
              <CloseIcon fontSize="small" />
            </IconButton>
          )}
        </SearchWrapper>

        {/* Filters */}
        <Box sx={{ mb: 3 }}>
          <Tabs 
            value={dateFilter} 
            onChange={(_event: React.SyntheticEvent, val: string) => {
              if (val === 'Custom Month') {
                setShowMonthPicker(true);
              } else {
                setDateFilter(val);
              }
            }}
            variant="scrollable"
            scrollButtons="auto"
            sx={{ mb: 2 }}
          >
            {dateFilters.map((filter: string) => (
              <Tab 
                key={filter} 
                label={filter === 'Custom Month' && monthFilter ? new Date(parseInt(monthFilter.split('-')[0]), parseInt(monthFilter.split('-')[1]) - 1, 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : filter}
                value={filter}
              />
            ))}
          </Tabs>

          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Chip
              label="All Staff"
              onClick={() => setStaffFilter('All Staff')}
              color={staffFilter === 'All Staff' ? 'primary' : 'default'}
              variant={staffFilter === 'All Staff' ? 'filled' : 'outlined'}
            />
            {staffList.map((staff: string) => (
              <Chip
                key={staff}
                label={staff}
                onClick={() => setStaffFilter(staff)}
                color={staffFilter === staff ? 'primary' : 'default'}
                variant={staffFilter === staff ? 'filled' : 'outlined'}
              />
            ))}
          </Box>
        </Box>

        {/* Loading State */}
        {loading && <LinearProgress sx={{ borderRadius: 2, mb: 3 }} />}

        {/* Orders Grid */}
        {paginatedOrders.length === 0 ? (
          <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 3 }}>
            <Avatar sx={{ width: 80, height: 80, mx: 'auto', mb: 2, bgcolor: '#F3F4F6' }}>
              <ReceiptIcon sx={{ fontSize: 40, color: '#9CA3AF' }} />
            </Avatar>
            <Typography variant="h6" sx={{ mb: 1, color: '#1F2937' }}>
              No Orders Found
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {searchQuery || staffFilter !== 'All Staff' || dateFilter !== 'All Time'
                ? 'Try adjusting your filters to see more orders'
                : 'Orders will appear here once customers place them'}
            </Typography>
          </Paper>
        ) : (
          <>
            <Grid container spacing={3}>
              {paginatedOrders.map((order: DisplayOrder) => {
                const statusConfig: StatusConfig = getStatusConfig(order.status);
                const paymentConfig: PaymentConfig = getPaymentConfig(order.originalOrder.payment_type);
                const StatusIcon = statusConfig.icon;
                const PaymentIcon = paymentConfig.icon;

                return (
                  <Grid item xs={12} md={6} lg={4} key={order.id}>
                    <OrderCard 
                      statuscolor={statusConfig.color}
                      onClick={() => handleOrderClick(order)}
                    >
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                          <Box>
                            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                              {order.id}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {order.time}
                            </Typography>
                          </Box>
                          <StatusChip
                            icon={<StatusIcon />}
                            label={statusConfig.label}
                            statuscolor={statusConfig.color}
                            size="small"
                          />
                        </Box>

                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                          <ReceiptIcon sx={{ fontSize: 16, color: '#9CA3AF' }} />
                          <Typography variant="body2" color="text.secondary" sx={{ flex: 1 }}>
                            {order.items.slice(0, 2).join(' • ')}
                            {order.items.length > 2 && ` +${order.items.length - 2} more`}
                          </Typography>
                        </Box>

                        <Divider sx={{ my: 1 }} />

                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <PersonIcon sx={{ fontSize: 14, color: '#9CA3AF' }} />
                            <Typography variant="body2" color="text.secondary">
                              {order.staff}
                            </Typography>
                          </Box>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <PaymentIcon sx={{ fontSize: 14, color: paymentConfig.color }} />
                            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: paymentConfig.color }}>
                              ₹{order.amount}
                            </Typography>
                          </Box>
                        </Box>
                      </CardContent>
                    </OrderCard>
                  </Grid>
                );
              })}
            </Grid>

            {/* Pagination */}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
              <TablePagination
                component="div"
                count={filteredOrders.length}
                page={page}
                onPageChange={handleChangePage}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={handleChangeRowsPerPage}
                rowsPerPageOptions={[5, 10, 25, 50]}
              />
            </Box>
          </>
        )}

        {/* Month Picker Dialog */}
        <Dialog
          open={showMonthPicker}
          onClose={() => setShowMonthPicker(false)}
          maxWidth="xs"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: 2,
            }
          }}
        >
          <DialogTitle>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6">Select Month</Typography>
              <IconButton onClick={() => setShowMonthPicker(false)} size="small">
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>
          <DialogContent>
            <List>
              {Array.from({ length: 12 }, (_, i) => {
                const date = new Date();
                date.setMonth(date.getMonth() - i);
                const value = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
                const label = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
                const isSelected = monthFilter === value;
                
                return (
                  <ListItem
                    key={value}
                    button
                    selected={isSelected}
                    onClick={() => {
                      setMonthFilter(value);
                      setDateFilter('Custom Month');
                      setShowMonthPicker(false);
                    }}
                    sx={{ borderRadius: 1, cursor: 'pointer' }}
                  >
                    <ListItemText primary={label} />
                    {isSelected && <CheckCircleIcon sx={{ color: '#6366F1' }} />}
                  </ListItem>
                );
              })}
            </List>
          </DialogContent>
        </Dialog>

        {/* Order Details Dialog */}
        <Dialog
          open={showOrderModal}
          onClose={() => setShowOrderModal(false)}
          maxWidth="md"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: 2,
            }
          }}
        >
          {selectedOrder && (
            <>
              <DialogTitle>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                      ORD-{selectedOrder.id.toString().padStart(6, '0')}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(selectedOrder.order_date).toLocaleString()}
                    </Typography>
                  </Box>
                  <IconButton onClick={() => setShowOrderModal(false)} size="small">
                    <CloseIcon />
                  </IconButton>
                </Box>
              </DialogTitle>

              <DialogContent dividers>
                {/* Status Update Section */}
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                    Order Status
                  </Typography>
                  <Stack direction="row" spacing={1}>
                    {['pending', 'completed', 'cancelled'].map((status: string) => {
                      const config: StatusConfig = getStatusConfig(status);
                      const isActive = selectedOrder.status === status;
                      const Icon = config.icon;
                      
                      return (
                        <Button
                          key={status}
                          variant={isActive ? 'contained' : 'outlined'}
                          startIcon={<Icon />}
                          onClick={() => updateOrderStatus(selectedOrder.id, status)}
                          disabled={updatingStatus}
                          sx={{
                            bgcolor: isActive ? config.color : 'transparent',
                            borderColor: config.color,
                            color: isActive ? '#FFF' : config.color,
                            '&:hover': {
                              bgcolor: isActive ? config.color : alpha(config.color, 0.1),
                              borderColor: config.color,
                            },
                            textTransform: 'capitalize',
                          }}
                        >
                          {status}
                        </Button>
                      );
                    })}
                  </Stack>
                </Box>

                {/* Items Section */}
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                    Order Items
                  </Typography>
                  <Paper variant="outlined" sx={{ p: 2 }}>
                    {selectedOrder.items?.map((item: OrderItem, index: number) => (
                      <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', py: 1, borderBottom: index < selectedOrder.items.length - 1 ? '1px solid #F3F4F6' : 'none' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Chip label={`${item.quantity}x`} size="small" color="primary" />
                          <Typography>{item.item_name}</Typography>
                        </Box>
                        <Typography sx={{ fontWeight: 600 }}>
                          ₹{item.price * item.quantity}
                        </Typography>
                      </Box>
                    ))}
                  </Paper>
                </Box>

                {/* Payment Details */}
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                    Payment Details
                  </Typography>
                  <Paper variant="outlined" sx={{ p: 2, bgcolor: '#F9FAFB' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography color="text.secondary">Payment Method</Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {React.createElement(getPaymentConfig(selectedOrder.payment_type).icon, { 
                          sx: { fontSize: 16, color: getPaymentConfig(selectedOrder.payment_type).color } 
                        })}
                        <Typography>{selectedOrder.payment_type.toUpperCase()}</Typography>
                      </Box>
                    </Box>
                    <Divider sx={{ my: 1 }} />
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography color="text.secondary">Total Amount</Typography>
                      <Typography variant="h6" sx={{ fontWeight: 700, color: '#6366F1' }}>
                        ₹{selectedOrder.total}
                      </Typography>
                    </Box>
                  </Paper>
                </Box>

                {/* Staff Information */}
                <Box>
                  <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                    Staff Information
                  </Typography>
                  <Paper variant="outlined" sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar sx={{ bgcolor: '#6366F1' }}>
                      <PersonIcon />
                    </Avatar>
                    <Typography>{selectedOrder.staff_name}</Typography>
                  </Paper>
                </Box>
              </DialogContent>

              <DialogActions sx={{ p: 2 }}>
                <Button onClick={() => setShowOrderModal(false)} variant="outlined" color="inherit">
                  Close
                </Button>
                <Button 
                  variant="contained" 
                  startIcon={<PrintIcon />} 
                  sx={{
                    background: "linear-gradient(135deg, #2563EB 0%, #06B6D4 100%)",
                    color: "#fff",
                    fontWeight: 600,
                    fontSize: "15px",
                    textTransform: "none",
                    px: 3,
                    py: 1.3,
                    borderRadius: "14px",
                    boxShadow: "0 8px 20px rgba(37,99,235,0.35)",
                    transition: "all .3s ease",
                    "&:hover": {
                      background: "linear-gradient(135deg, #1D4ED8 0%, #0891B2 100%)",
                      transform: "translateY(-3px)",
                      boxShadow: "0 12px 28px rgba(37,99,235,0.45)",
                    },
                    "&:active": {
                      transform: "scale(0.98)",
                    },
                  }}
                >
                  Print Receipt
                </Button>
              </DialogActions>
            </>
          )}
        </Dialog>

        {/* Snackbar */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={3000}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert 
            onClose={() => setSnackbar({ ...snackbar, open: false })} 
            severity={snackbar.severity}
            sx={{ width: '100%' }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Container>
    </Box>
  );
};

export default OrdersScreen;