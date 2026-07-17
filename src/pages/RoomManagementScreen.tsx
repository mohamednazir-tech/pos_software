import React, { useState, useMemo, useEffect } from 'react';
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
  LinearProgress,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  InputAdornment,
  Tooltip,
  useTheme,
  alpha,
  Snackbar,
  Alert,
  TablePagination,
  Switch,
  FormControlLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  ToggleButton,
  ToggleButtonGroup,
  Tab,
  Tabs,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Close as CloseIcon,
  Bed as BedIcon,
  MeetingRoom as RoomIcon,
  AttachMoney as PriceIcon,
  Star as StarIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Hotel as HotelIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Build as MaintenanceIcon,
  Person as PersonIcon,
  Wifi as WifiIcon,
  AcUnit as AcUnitIcon,
  Tv as TvIcon,
  ViewModule as ViewModuleIcon,
  ViewList as ViewListIcon,
  Restaurant as RestaurantIcon,
  TableRestaurant as TableRestaurantIcon,
  Chair as ChairIcon,
  People as PeopleIcon,
} from '@mui/icons-material';
import { styled, Theme } from '@mui/material/styles';
import { roomsAPI, diningTablesAPI } from '../services/api';

// Type Definitions
interface Room {
  id: number;
  room_number: string;
  room_type: 'single' | 'double' | 'suite' | 'deluxe';
  price: number;
  status: 'available' | 'occupied' | 'maintenance' | 'cleaning';
  is_active: boolean;
  amenities?: string[];
  created_at: string;
}

interface DiningTable {
  id: number;
  table_number: string;
  capacity: number;
  status: 'available' | 'occupied' | 'reserved' | 'maintenance';
  location: 'indoor' | 'outdoor' | 'terrace';
  is_active: boolean;
  created_at: string;
}

interface RoomTypeConfig {
  color: string;
  bgColor: string;
  icon: React.ElementType;
  label: string;
}

interface RoomStatusConfig {
  color: string;
  bgColor: string;
  icon: React.ElementType;
  label: string;
}

interface DiningTableStatusConfig {
  color: string;
  bgColor: string;
  icon: React.ElementType;
  label: string;
}

interface FormData {
  room_number: string;
  room_type: 'single' | 'double' | 'suite' | 'deluxe';
  price: string;
  status: 'available' | 'occupied' | 'maintenance' | 'cleaning';
  is_active: boolean;
  amenities: string[];
}

interface DiningTableFormData {
  table_number: string;
  capacity: string;
  status: 'available' | 'occupied' | 'reserved' | 'maintenance';
  location: 'indoor' | 'outdoor' | 'terrace';
  is_active: boolean;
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

const RoomCard = styled(Card, {
  shouldForwardProp: (prop) => prop !== 'statuscolor',
})<{ statuscolor?: string }>(({ theme, statuscolor }) => ({
  position: 'relative',
  overflow: 'hidden',
  transition: 'transform 0.2s, box-shadow 0.2s',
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

const StatCard = styled(Paper, {
  shouldForwardProp: (prop) => prop !== 'bgcolor',
})<{ bgcolor?: string }>(({ bgcolor }) => ({
  padding: '16px',
  textAlign: 'center',
  borderRadius: '16px',
  backgroundColor: bgcolor || '#FFF',
  border: '1px solid #E5E7EB',
  transition: 'transform 0.2s',
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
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

const StyledTableRow = styled(TableRow)(({ theme }) => ({
  '&:nth-of-type(odd)': {
    backgroundColor: theme.palette.action.hover,
  },
  '&:hover': {
    backgroundColor: alpha(theme.palette.primary.main, 0.04),
  },
}));

const RoomManagementScreen: React.FC = () => {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState<number>(0);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [diningTables, setDiningTables] = useState<DiningTable[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [editingDiningTable, setEditingDiningTable] = useState<DiningTable | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [tableStatusFilter, setTableStatusFilter] = useState<string>('all');
  const [locationFilter, setLocationFilter] = useState<string>('all');
  const [snackbar, setSnackbar] = useState<SnackbarState>({ open: false, message: '', severity: 'success' });
  const [page, setPage] = useState<number>(0);
  const [rowsPerPage, setRowsPerPage] = useState<number>(6);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
  const [roomToDelete, setRoomToDelete] = useState<Room | null>(null);
  const [tableToDelete, setTableToDelete] = useState<DiningTable | null>(null);
  const [viewMode, setViewMode] = useState<'card' | 'table'>('card');
  const [isDiningTableModal, setIsDiningTableModal] = useState<boolean>(false);
  
  const [formData, setFormData] = useState<FormData>({
    room_number: '',
    room_type: 'single',
    price: '',
    status: 'available',
    is_active: true,
    amenities: [],
  });

  const [diningTableFormData, setDiningTableFormData] = useState<DiningTableFormData>({
    table_number: '',
    capacity: '',
    status: 'available',
    location: 'indoor',
    is_active: true,
  });

  // Fetch data from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch rooms from API
        const roomsData = await roomsAPI.getAll();
        setRooms(roomsData);
        
        // Fetch dining tables from API
        const tablesData = await diningTablesAPI.getAll();
        setDiningTables(tablesData);
      } catch (error) {
        console.error('Error fetching data:', error);
        setSnackbar({ open: true, message: 'Failed to load data', severity: 'error' });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Stats for Rooms
  const roomStats = useMemo(() => ({
    total: rooms.length,
    available: rooms.filter(r => r.status === 'available').length,
    occupied: rooms.filter(r => r.status === 'occupied').length,
    maintenance: rooms.filter(r => r.status === 'maintenance').length,
  }), [rooms]);

  // Stats for Dining Tables
  const tableStats = useMemo(() => ({
    total: diningTables.length,
    available: diningTables.filter(t => t.status === 'available').length,
    occupied: diningTables.filter(t => t.status === 'occupied').length,
    reserved: diningTables.filter(t => t.status === 'reserved').length,
    maintenance: diningTables.filter(t => t.status === 'maintenance').length,
  }), [diningTables]);

  // Filter rooms
  const filteredRooms = useMemo(() => {
    let filtered = [...rooms];
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(r => 
        r.room_number.toLowerCase().includes(query) ||
        r.room_type.toLowerCase().includes(query) ||
        r.status.toLowerCase().includes(query)
      );
    }
    
    if (typeFilter !== 'all') {
      filtered = filtered.filter(r => r.room_type === typeFilter);
    }
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(r => r.status === statusFilter);
    }
    
    return filtered;
  }, [rooms, searchQuery, typeFilter, statusFilter]);

  // Filter dining tables
  const filteredDiningTables = useMemo(() => {
    let filtered = [...diningTables];
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(t => 
        t.table_number.toLowerCase().includes(query) ||
        t.status.toLowerCase().includes(query) ||
        t.location.toLowerCase().includes(query)
      );
    }
    
    if (tableStatusFilter !== 'all') {
      filtered = filtered.filter(t => t.status === tableStatusFilter);
    }
    
    if (locationFilter !== 'all') {
      filtered = filtered.filter(t => t.location === locationFilter);
    }
    
    return filtered;
  }, [diningTables, searchQuery, tableStatusFilter, locationFilter]);

  // Get room type configuration
  const getRoomTypeConfig = (type: 'single' | 'double' | 'suite' | 'deluxe'): RoomTypeConfig => {
    const configs: Record<string, RoomTypeConfig> = {
      single: { color: '#3B82F6', bgColor: '#DBEAFE', icon: PersonIcon, label: 'Single' },
      double: { color: '#10B981', bgColor: '#D1FAE5', icon: BedIcon, label: 'Double' },
      suite: { color: '#8B5CF6', bgColor: '#EDE9FE', icon: StarIcon, label: 'Suite' },
      deluxe: { color: '#F59E0B', bgColor: '#FEF3C7', icon: HotelIcon, label: 'Deluxe' },
    };
    return configs[type] || configs.single;
  };

  // Get room status configuration
  const getRoomStatusConfig = (status: 'available' | 'occupied' | 'maintenance' | 'cleaning'): RoomStatusConfig => {
    const configs: Record<string, RoomStatusConfig> = {
      available: { color: '#10B981', bgColor: '#D1FAE5', icon: CheckCircleIcon, label: 'Available' },
      occupied: { color: '#EF4444', bgColor: '#FEE2E2', icon: PersonIcon, label: 'Occupied' },
      maintenance: { color: '#F59E0B', bgColor: '#FEF3C7', icon: MaintenanceIcon, label: 'Maintenance' },
      cleaning: { color: '#6366F1', bgColor: '#E0E7FF', icon: RoomIcon, label: 'Cleaning' },
    };
    return configs[status] || configs.available;
  };

  // Get dining table status configuration
  const getTableStatusConfig = (status: 'available' | 'occupied' | 'reserved' | 'maintenance'): DiningTableStatusConfig => {
    const configs: Record<string, DiningTableStatusConfig> = {
      available: { color: '#10B981', bgColor: '#D1FAE5', icon: CheckCircleIcon, label: 'Available' },
      occupied: { color: '#EF4444', bgColor: '#FEE2E2', icon: PeopleIcon, label: 'Occupied' },
      reserved: { color: '#8B5CF6', bgColor: '#EDE9FE', icon: ChairIcon, label: 'Reserved' },
      maintenance: { color: '#F59E0B', bgColor: '#FEF3C7', icon: MaintenanceIcon, label: 'Maintenance' },
    };
    return configs[status] || configs.available;
  };

  // Get location icon
  const getLocationIcon = (location: 'indoor' | 'outdoor' | 'terrace') => {
    const icons = {
      indoor: <RoomIcon sx={{ fontSize: 16 }} />,
      outdoor: <HotelIcon sx={{ fontSize: 16 }} />,
      terrace: <StarIcon sx={{ fontSize: 16 }} />,
    };
    return icons[location] || icons.indoor;
  };

  // Handlers for Rooms
  const handleAddRoom = (): void => {
    setEditingRoom(null);
    setEditingDiningTable(null);
    setIsDiningTableModal(false);
    setFormData({ room_number: '', room_type: 'single', price: '', status: 'available', is_active: true, amenities: [] });
    setModalOpen(true);
  };

  const handleEditRoom = (room: Room): void => {
    setEditingRoom(room);
    setEditingDiningTable(null);
    setIsDiningTableModal(false);
    setFormData({ 
      room_number: room.room_number, 
      room_type: room.room_type, 
      price: room.price.toString(),
      status: room.status, 
      is_active: room.is_active,
      amenities: room.amenities || [],
    });
    setModalOpen(true);
  };

  const handleDeleteRoom = (room: Room): void => {
    setRoomToDelete(room);
    setTableToDelete(null);
    setDeleteDialogOpen(true);
  };

  const confirmDeleteRoom = async (): Promise<void> => {
    if (!roomToDelete) return;
    
    try {
      await roomsAPI.delete(roomToDelete.id);
      setRooms(rooms.filter(r => r.id !== roomToDelete.id));
      setSnackbar({ open: true, message: 'Room deleted successfully', severity: 'success' });
    } catch (error) {
      console.error('Error deleting room:', error);
      setSnackbar({ open: true, message: 'Failed to delete room', severity: 'error' });
    } finally {
      setDeleteDialogOpen(false);
      setRoomToDelete(null);
    }
  };

  const handleSaveRoom = async (): Promise<void> => {
    if (!formData.room_number || !formData.price || !formData.room_type) {
      setSnackbar({ open: true, message: 'Please fill all required fields', severity: 'error' });
      return;
    }

    try {
      if (editingRoom) {
        const updatedRoom = await roomsAPI.update(editingRoom.id, {
          room_number: formData.room_number,
          room_type: formData.room_type,
          price: parseFloat(formData.price),
          status: formData.status,
          is_active: formData.is_active,
          amenities: formData.amenities,
        });
        setRooms(rooms.map(r => r.id === editingRoom.id ? updatedRoom : r));
        setSnackbar({ open: true, message: 'Room updated successfully', severity: 'success' });
      } else {
        const newRoom = await roomsAPI.create({
          room_number: formData.room_number,
          room_type: formData.room_type,
          price: parseFloat(formData.price),
          status: formData.status,
          is_active: formData.is_active,
          amenities: formData.amenities,
        });
        setRooms([...rooms, newRoom]);
        setSnackbar({ open: true, message: 'Room added successfully', severity: 'success' });
      }
      setModalOpen(false);
    } catch (error) {
      console.error('Error saving room:', error);
      setSnackbar({ open: true, message: 'Failed to save room', severity: 'error' });
    }
  };

  const toggleRoomStatus = async (room: Room): Promise<void> => {
    try {
      const newStatus = room.status === 'available' ? 'maintenance' : 'available';
      await roomsAPI.update(room.id, { ...room, status: newStatus });
      setRooms(rooms.map(r => r.id === room.id ? { ...r, status: newStatus } : r));
      setSnackbar({ open: true, message: 'Room status updated successfully', severity: 'success' });
    } catch (error) {
      console.error('Error toggling room status:', error);
      setSnackbar({ open: true, message: 'Failed to update room status', severity: 'error' });
    }
  };

  const toggleRoomActive = async (room: Room): Promise<void> => {
    try {
      await roomsAPI.update(room.id, { ...room, is_active: !room.is_active });
      setRooms(rooms.map(r => r.id === room.id ? { ...r, is_active: !r.is_active } : r));
      setSnackbar({ open: true, message: 'Room availability updated successfully', severity: 'success' });
    } catch (error) {
      console.error('Error toggling room active status:', error);
      setSnackbar({ open: true, message: 'Failed to update room availability', severity: 'error' });
    }
  };

  // Handlers for Dining Tables
  const handleAddDiningTable = (): void => {
    setEditingDiningTable(null);
    setEditingRoom(null);
    setIsDiningTableModal(true);
    setDiningTableFormData({ table_number: '', capacity: '', status: 'available', location: 'indoor', is_active: true });
    setModalOpen(true);
  };

  const handleEditDiningTable = (table: DiningTable): void => {
    setEditingDiningTable(table);
    setEditingRoom(null);
    setIsDiningTableModal(true);
    setDiningTableFormData({ 
      table_number: table.table_number, 
      capacity: table.capacity.toString(),
      status: table.status, 
      location: table.location,
      is_active: table.is_active,
    });
    setModalOpen(true);
  };

  const handleDeleteDiningTable = (table: DiningTable): void => {
    setTableToDelete(table);
    setRoomToDelete(null);
    setDeleteDialogOpen(true);
  };

  const confirmDeleteDiningTable = async (): Promise<void> => {
    if (!tableToDelete) return;
    
    try {
      await diningTablesAPI.delete(tableToDelete.id);
      setDiningTables(diningTables.filter(t => t.id !== tableToDelete.id));
      setSnackbar({ open: true, message: 'Dining table deleted successfully', severity: 'success' });
    } catch (error) {
      console.error('Error deleting dining table:', error);
      setSnackbar({ open: true, message: 'Failed to delete dining table', severity: 'error' });
    } finally {
      setDeleteDialogOpen(false);
      setTableToDelete(null);
    }
  };

  const handleSaveDiningTable = async (): Promise<void> => {
    if (!diningTableFormData.table_number || !diningTableFormData.capacity) {
      setSnackbar({ open: true, message: 'Please fill all required fields', severity: 'error' });
      return;
    }

    try {
      if (editingDiningTable) {
        // Update existing dining table
        const updatedTable = await diningTablesAPI.update(editingDiningTable.id, {
          table_number: diningTableFormData.table_number,
          capacity: parseInt(diningTableFormData.capacity),
          status: diningTableFormData.status,
          location: diningTableFormData.location,
          is_active: diningTableFormData.is_active,
        });
        setDiningTables(diningTables.map(t => t.id === editingDiningTable.id ? updatedTable : t));
        setSnackbar({ open: true, message: 'Dining table updated successfully', severity: 'success' });
      } else {
        // Create new dining table
        const newTable = await diningTablesAPI.create({
          table_number: diningTableFormData.table_number,
          capacity: parseInt(diningTableFormData.capacity),
          status: diningTableFormData.status,
          location: diningTableFormData.location,
          is_active: diningTableFormData.is_active,
        });
        setDiningTables([...diningTables, newTable]);
        setSnackbar({ open: true, message: 'Dining table added successfully', severity: 'success' });
      }
      setModalOpen(false);
    } catch (error) {
      console.error('Error saving dining table:', error);
      setSnackbar({ open: true, message: 'Failed to save dining table', severity: 'error' });
    }
  };

  const toggleTableStatus = async (table: DiningTable): Promise<void> => {
    try {
      const newStatus = table.status === 'available' ? 'maintenance' : 'available';
      await diningTablesAPI.update(table.id, { ...table, status: newStatus });
      setDiningTables(diningTables.map(t => t.id === table.id ? { ...t, status: newStatus } : t));
      setSnackbar({ open: true, message: 'Table status updated successfully', severity: 'success' });
    } catch (error) {
      console.error('Error toggling table status:', error);
      setSnackbar({ open: true, message: 'Failed to update table status', severity: 'error' });
    }
  };

  const toggleTableActive = async (table: DiningTable): Promise<void> => {
    try {
      await diningTablesAPI.update(table.id, { ...table, is_active: !table.is_active });
      setDiningTables(diningTables.map(t => t.id === table.id ? { ...t, is_active: !t.is_active } : t));
      setSnackbar({ open: true, message: 'Table availability updated successfully', severity: 'success' });
    } catch (error) {
      console.error('Error toggling table active status:', error);
      setSnackbar({ open: true, message: 'Failed to update table availability', severity: 'error' });
    }
  };

  const handleChangePage = (_event: React.MouseEvent<HTMLButtonElement> | null, newPage: number): void => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>): void => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleAmenityToggle = (amenity: string): void => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }));
  };

  const handleViewChange = (_event: React.MouseEvent<HTMLElement>, newView: 'card' | 'table' | null): void => {
    if (newView !== null) {
      setViewMode(newView);
      setPage(0);
    }
  };

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number): void => {
    setActiveTab(newValue);
    setSearchQuery('');
    setTypeFilter('all');
    setStatusFilter('all');
    setTableStatusFilter('all');
    setLocationFilter('all');
    setPage(0);
  };

  // Get paginated data
  const getPaginatedData = (data: any[]) => {
    return data.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  };

  // Render room card view
  const renderRoomCardView = () => (
    <Grid container spacing={3}>
      {getPaginatedData(filteredRooms).map((room) => {
        const typeConfig = getRoomTypeConfig(room.room_type);
        const statusConfig = getRoomStatusConfig(room.status);
        const TypeIcon = typeConfig.icon;
        const StatusIcon = statusConfig.icon;
        
        return (
          <Grid item xs={12} sm={6} lg={4} key={room.id}>
            <RoomCard statuscolor={statusConfig.color}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Avatar 
                      sx={{ 
                        bgcolor: typeConfig.bgColor, 
                        color: typeConfig.color,
                        width: 48,
                        height: 48,
                      }}
                    >
                      <TypeIcon />
                    </Avatar>
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        Room {room.room_number}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                        <StatusChip
                          icon={<StatusIcon />}
                          label={statusConfig.label}
                          statuscolor={statusConfig.color}
                          size="small"
                        />
                        <Chip
                          label={typeConfig.label}
                          size="small"
                          sx={{ 
                            backgroundColor: typeConfig.bgColor,
                            color: typeConfig.color,
                            fontWeight: 600
                          }}
                        />
                      </Box>
                    </Box>
                  </Box>
                  <Tooltip title={room.is_active ? 'Active' : 'Inactive'}>
                    <IconButton 
                      size="small"
                      onClick={() => toggleRoomActive(room)}
                      sx={{ 
                        color: room.is_active ? '#10B981' : '#EF4444',
                        '&:hover': { 
                          bgcolor: room.is_active ? alpha('#10B981', 0.1) : alpha('#EF4444', 0.1) 
                        }
                      }}
                    >
                      {room.is_active ? <CheckCircleIcon /> : <CancelIcon />}
                    </IconButton>
                  </Tooltip>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <PriceIcon sx={{ fontSize: 16, color: '#9CA3AF' }} />
                  <Typography variant="body2" color="text.secondary">
                    ₹{room.price.toLocaleString()}/night
                  </Typography>
                </Box>

                {room.amenities && room.amenities.length > 0 && (
                  <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mt: 1 }}>
                    {room.amenities.includes('wifi') && <WifiIcon sx={{ fontSize: 16, color: '#6366F1' }} />}
                    {room.amenities.includes('ac') && <AcUnitIcon sx={{ fontSize: 16, color: '#06B6D4' }} />}
                    {room.amenities.includes('tv') && <TvIcon sx={{ fontSize: 16, color: '#8B5CF6' }} />}
                  </Box>
                )}

                {room.created_at && (
                  <Box sx={{ mt: 1 }}>
                    <Typography variant="caption" color="text.secondary">
                      Added: {new Date(room.created_at).toLocaleDateString()}
                    </Typography>
                  </Box>
                )}
              </CardContent>
              
              <Divider />
              
              <CardActions sx={{ justifyContent: 'flex-end', gap: 1, px: 2, py: 1.5 }}>
                <Tooltip title="Edit">
                  <IconButton 
                    size="small" 
                    onClick={() => handleEditRoom(room)}
                    sx={{ color: typeConfig.color }}
                  >
                    <EditIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Toggle Status">
                  <IconButton 
                    size="small" 
                    onClick={() => toggleRoomStatus(room)}
                    sx={{ color: statusConfig.color }}
                  >
                    <MaintenanceIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Delete">
                  <IconButton 
                    size="small" 
                    onClick={() => handleDeleteRoom(room)}
                    sx={{ color: '#EF4444' }}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </CardActions>
            </RoomCard>
          </Grid>
        );
      })}
    </Grid>
  );

  // Render dining table card view
  const renderDiningTableCardView = () => (
    <Grid container spacing={3}>
      {getPaginatedData(filteredDiningTables).map((table) => {
        const statusConfig = getTableStatusConfig(table.status);
        const StatusIcon = statusConfig.icon;
        
        return (
          <Grid item xs={12} sm={6} lg={4} key={table.id}>
            <RoomCard statuscolor={statusConfig.color}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Avatar 
                      sx={{ 
                        bgcolor: '#F3E8FF', 
                        color: '#7C3AED',
                        width: 48,
                        height: 48,
                      }}
                    >
                      <TableRestaurantIcon />
                    </Avatar>
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        Table {table.table_number}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                        <StatusChip
                          icon={<StatusIcon />}
                          label={statusConfig.label}
                          statuscolor={statusConfig.color}
                          size="small"
                        />
                        <Chip
                          label={table.location}
                          size="small"
                          sx={{ 
                            backgroundColor: '#E0E7FF',
                            color: '#6366F1',
                            fontWeight: 600
                          }}
                        />
                      </Box>
                    </Box>
                  </Box>
                  <Tooltip title={table.is_active ? 'Active' : 'Inactive'}>
                    <IconButton 
                      size="small"
                      onClick={() => toggleTableActive(table)}
                      sx={{ 
                        color: table.is_active ? '#10B981' : '#EF4444',
                        '&:hover': { 
                          bgcolor: table.is_active ? alpha('#10B981', 0.1) : alpha('#EF4444', 0.1) 
                        }
                      }}
                    >
                      {table.is_active ? <CheckCircleIcon /> : <CancelIcon />}
                    </IconButton>
                  </Tooltip>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <PeopleIcon sx={{ fontSize: 16, color: '#9CA3AF' }} />
                  <Typography variant="body2" color="text.secondary">
                    Capacity: {table.capacity} {table.capacity === 1 ? 'person' : 'people'}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {getLocationIcon(table.location)}
                  <Typography variant="body2" color="text.secondary">
                    Location: {table.location.charAt(0).toUpperCase() + table.location.slice(1)}
                  </Typography>
                </Box>

                {table.created_at && (
                  <Box sx={{ mt: 1 }}>
                    <Typography variant="caption" color="text.secondary">
                      Added: {new Date(table.created_at).toLocaleDateString()}
                    </Typography>
                  </Box>
                )}
              </CardContent>
              
              <Divider />
              
              <CardActions sx={{ justifyContent: 'flex-end', gap: 1, px: 2, py: 1.5 }}>
                <Tooltip title="Edit">
                  <IconButton 
                    size="small" 
                    onClick={() => handleEditDiningTable(table)}
                    sx={{ color: '#7C3AED' }}
                  >
                    <EditIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Toggle Status">
                  <IconButton 
                    size="small" 
                    onClick={() => toggleTableStatus(table)}
                    sx={{ color: statusConfig.color }}
                  >
                    <MaintenanceIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Delete">
                  <IconButton 
                    size="small" 
                    onClick={() => handleDeleteDiningTable(table)}
                    sx={{ color: '#EF4444' }}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </CardActions>
            </RoomCard>
          </Grid>
        );
      })}
    </Grid>
  );

  // Render room table view
  const renderRoomTableView = () => (
    <TableContainer component={Paper} sx={{ borderRadius: 2, overflow: 'hidden' }}>
      <Table>
        <TableHead>
          <TableRow sx={{ backgroundColor: '#F3F4F6' }}>
            <TableCell sx={{ fontWeight: 600 }}>Room #</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Type</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Price/Night</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Amenities</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Added</TableCell>
            <TableCell sx={{ fontWeight: 600, textAlign: 'center' }}>Active</TableCell>
            <TableCell sx={{ fontWeight: 600, textAlign: 'center' }}>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {getPaginatedData(filteredRooms).map((room) => {
            const typeConfig = getRoomTypeConfig(room.room_type);
            const statusConfig = getRoomStatusConfig(room.status);
            const StatusIcon = statusConfig.icon;
            
            return (
              <StyledTableRow key={room.id}>
                <TableCell>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {room.room_number}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={typeConfig.label}
                    size="small"
                    sx={{ 
                      backgroundColor: typeConfig.bgColor,
                      color: typeConfig.color,
                      fontWeight: 600
                    }}
                  />
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    ₹{room.price.toLocaleString()}
                  </Typography>
                </TableCell>
                <TableCell>
                  <StatusChip
                    icon={<StatusIcon />}
                    label={statusConfig.label}
                    statuscolor={statusConfig.color}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    {room.amenities?.includes('wifi') && (
                      <Tooltip title="WiFi">
                        <WifiIcon sx={{ fontSize: 18, color: '#6366F1' }} />
                      </Tooltip>
                    )}
                    {room.amenities?.includes('ac') && (
                      <Tooltip title="AC">
                        <AcUnitIcon sx={{ fontSize: 18, color: '#06B6D4' }} />
                      </Tooltip>
                    )}
                    {room.amenities?.includes('tv') && (
                      <Tooltip title="TV">
                        <TvIcon sx={{ fontSize: 18, color: '#8B5CF6' }} />
                      </Tooltip>
                    )}
                    {(!room.amenities || room.amenities.length === 0) && (
                      <Typography variant="caption" color="text.secondary">
                        None
                      </Typography>
                    )}
                  </Box>
                </TableCell>
                <TableCell>
                  <Typography variant="caption" color="text.secondary">
                    {new Date(room.created_at).toLocaleDateString()}
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <Switch
                    checked={room.is_active}
                    onChange={() => toggleRoomActive(room)}
                    size="small"
                    color="success"
                  />
                </TableCell>
                <TableCell align="center">
                  <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                    <Tooltip title="Edit">
                      <IconButton 
                        size="small" 
                        onClick={() => handleEditRoom(room)}
                        sx={{ color: typeConfig.color }}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Toggle Status">
                      <IconButton 
                        size="small" 
                        onClick={() => toggleRoomStatus(room)}
                        sx={{ color: statusConfig.color }}
                      >
                        <MaintenanceIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton 
                        size="small" 
                        onClick={() => handleDeleteRoom(room)}
                        sx={{ color: '#EF4444' }}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </TableCell>
              </StyledTableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );

  // Render dining table table view
  const renderDiningTableTableView = () => (
    <TableContainer component={Paper} sx={{ borderRadius: 2, overflow: 'hidden' }}>
      <Table>
        <TableHead>
          <TableRow sx={{ backgroundColor: '#F3F4F6' }}>
            <TableCell sx={{ fontWeight: 600 }}>Table #</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Capacity</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Location</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Added</TableCell>
            <TableCell sx={{ fontWeight: 600, textAlign: 'center' }}>Active</TableCell>
            <TableCell sx={{ fontWeight: 600, textAlign: 'center' }}>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {getPaginatedData(filteredDiningTables).map((table) => {
            const statusConfig = getTableStatusConfig(table.status);
            const StatusIcon = statusConfig.icon;
            
            return (
              <StyledTableRow key={table.id}>
                <TableCell>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {table.table_number}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {table.capacity} {table.capacity === 1 ? 'person' : 'people'}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={table.location.charAt(0).toUpperCase() + table.location.slice(1)}
                    size="small"
                    sx={{ 
                      backgroundColor: '#E0E7FF',
                      color: '#6366F1',
                      fontWeight: 600
                    }}
                  />
                </TableCell>
                <TableCell>
                  <StatusChip
                    icon={<StatusIcon />}
                    label={statusConfig.label}
                    statuscolor={statusConfig.color}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Typography variant="caption" color="text.secondary">
                    {new Date(table.created_at).toLocaleDateString()}
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <Switch
                    checked={table.is_active}
                    onChange={() => toggleTableActive(table)}
                    size="small"
                    color="success"
                  />
                </TableCell>
                <TableCell align="center">
                  <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                    <Tooltip title="Edit">
                      <IconButton 
                        size="small" 
                        onClick={() => handleEditDiningTable(table)}
                        sx={{ color: '#7C3AED' }}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Toggle Status">
                      <IconButton 
                        size="small" 
                        onClick={() => toggleTableStatus(table)}
                        sx={{ color: statusConfig.color }}
                      >
                        <MaintenanceIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton 
                        size="small" 
                        onClick={() => handleDeleteDiningTable(table)}
                        sx={{ color: '#EF4444' }}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </TableCell>
              </StyledTableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );

  return (
    <Box sx={{ bgcolor: '#F9FAFB', minHeight: '100vh', pb: 4 }}>
      {/* Header */}
      <StyledHeader>
        <Container maxWidth="xl">
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box>
              <Typography variant="h4" sx={{ color: '#FFF', fontWeight: 700, mb: 0.5 }}>
                Room & Dining Management
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                {activeTab === 0 
                  ? `${roomStats.total} ${roomStats.total === 1 ? 'room' : 'rooms'} total`
                  : `${tableStats.total} ${tableStats.total === 1 ? 'table' : 'tables'} total`
                }
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <ToggleButtonGroup
                value={viewMode}
                exclusive
                onChange={handleViewChange}
                aria-label="view mode"
                size="small"
                sx={{
                  bgcolor: 'rgba(255,255,255,0.15)',
                  '& .MuiToggleButton-root': {
                    color: 'rgba(255,255,255,0.7)',
                    borderColor: 'rgba(255,255,255,0.2)',
                    '&.Mui-selected': {
                      color: '#FFF',
                      bgcolor: 'rgba(255,255,255,0.25)',
                    },
                    '&:hover': {
                      bgcolor: 'rgba(255,255,255,0.1)',
                    },
                  },
                }}
              >
                <ToggleButton value="card" aria-label="card view">
                  <ViewModuleIcon />
                </ToggleButton>
                <ToggleButton value="table" aria-label="table view">
                  <ViewListIcon />
                </ToggleButton>
              </ToggleButtonGroup>
              <Button
                variant="contained"
                startIcon={activeTab === 0 ? <AddIcon /> : <TableRestaurantIcon />}
                onClick={activeTab === 0 ? handleAddRoom : handleAddDiningTable}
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
                {activeTab === 0 ? 'Add Room' : 'Add Table'}
              </Button>
            </Box>
          </Box>
        </Container>
      </StyledHeader>

      <Container maxWidth="xl">
        {/* Tabs */}
        <Box sx={{ mb: 3 }}>
          <Tabs 
            value={activeTab} 
            onChange={handleTabChange}
            sx={{
              '& .MuiTab-root': {
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '1rem',
                minHeight: 48,
              },
              '& .Mui-selected': {
                color: '#2563EB',
              },
              '& .MuiTabs-indicator': {
                backgroundColor: '#2563EB',
              },
            }}
          >
            <Tab 
              icon={<HotelIcon />} 
              label="Rooms" 
              iconPosition="start"
              sx={{ 
                '&:hover': { backgroundColor: alpha('#2563EB', 0.04) },
                borderRadius: '8px 8px 0 0',
              }}
            />
            <Tab 
              icon={<RestaurantIcon />} 
              label="Dining Tables" 
              iconPosition="start"
              sx={{ 
                '&:hover': { backgroundColor: alpha('#2563EB', 0.04) },
                borderRadius: '8px 8px 0 0',
              }}
            />
          </Tabs>
        </Box>

        {/* Search Bar */}
        <SearchWrapper elevation={2}>
          <SearchIcon sx={{ color: '#9CA3AF', ml: 1 }} />
          <TextField
            fullWidth
            placeholder={activeTab === 0 
              ? "Search rooms by number, type, or status..." 
              : "Search tables by number, status, or location..."
            }
            variant="standard"
            value={searchQuery}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
            InputProps={{
              disableUnderline: true
            }}
            sx={{ mx: 1 }}
          />
          {searchQuery && (
            <IconButton size="small" onClick={() => setSearchQuery('')}>
              <CloseIcon fontSize="small" />
            </IconButton>
          )}
          {searchQuery && (
            <Chip 
              label={`${activeTab === 0 ? filteredRooms.length : filteredDiningTables.length} results`} 
              size="small" 
              sx={{ mr: 1 }}
            />
          )}
        </SearchWrapper>

        {/* Stats Cards */}
        {activeTab === 0 ? (
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={6} sm={3}>
              <StatCard bgcolor="#EEF2FF">
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 1 }}>
                  <Avatar sx={{ width: 40, height: 40, bgcolor: '#6366F1' }}>
                    <HotelIcon sx={{ color: '#FFF' }} />
                  </Avatar>
                </Box>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>{roomStats.total}</Typography>
                <Typography variant="body2" color="text.secondary">Total Rooms</Typography>
              </StatCard>
            </Grid>
            <Grid item xs={6} sm={3}>
              <StatCard bgcolor="#F0FDF4">
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 1 }}>
                  <Avatar sx={{ width: 40, height: 40, bgcolor: '#10B981' }}>
                    <CheckCircleIcon sx={{ color: '#FFF' }} />
                  </Avatar>
                </Box>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>{roomStats.available}</Typography>
                <Typography variant="body2" color="text.secondary">Available</Typography>
              </StatCard>
            </Grid>
            <Grid item xs={6} sm={3}>
              <StatCard bgcolor="#FEF2F2">
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 1 }}>
                  <Avatar sx={{ width: 40, height: 40, bgcolor: '#EF4444' }}>
                    <PersonIcon sx={{ color: '#FFF' }} />
                  </Avatar>
                </Box>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>{roomStats.occupied}</Typography>
                <Typography variant="body2" color="text.secondary">Occupied</Typography>
              </StatCard>
            </Grid>
            <Grid item xs={6} sm={3}>
              <StatCard bgcolor="#FEF3C7">
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 1 }}>
                  <Avatar sx={{ width: 40, height: 40, bgcolor: '#F59E0B' }}>
                    <MaintenanceIcon sx={{ color: '#FFF' }} />
                  </Avatar>
                </Box>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>{roomStats.maintenance}</Typography>
                <Typography variant="body2" color="text.secondary">Maintenance</Typography>
              </StatCard>
            </Grid>
          </Grid>
        ) : (
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={6} sm={3}>
              <StatCard bgcolor="#EEF2FF">
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 1 }}>
                  <Avatar sx={{ width: 40, height: 40, bgcolor: '#6366F1' }}>
                    <TableRestaurantIcon sx={{ color: '#FFF' }} />
                  </Avatar>
                </Box>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>{tableStats.total}</Typography>
                <Typography variant="body2" color="text.secondary">Total Tables</Typography>
              </StatCard>
            </Grid>
            <Grid item xs={6} sm={3}>
              <StatCard bgcolor="#F0FDF4">
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 1 }}>
                  <Avatar sx={{ width: 40, height: 40, bgcolor: '#10B981' }}>
                    <CheckCircleIcon sx={{ color: '#FFF' }} />
                  </Avatar>
                </Box>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>{tableStats.available}</Typography>
                <Typography variant="body2" color="text.secondary">Available</Typography>
              </StatCard>
            </Grid>
            <Grid item xs={6} sm={3}>
              <StatCard bgcolor="#FEF2F2">
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 1 }}>
                  <Avatar sx={{ width: 40, height: 40, bgcolor: '#EF4444' }}>
                    <PeopleIcon sx={{ color: '#FFF' }} />
                  </Avatar>
                </Box>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>{tableStats.occupied}</Typography>
                <Typography variant="body2" color="text.secondary">Occupied</Typography>
              </StatCard>
            </Grid>
            <Grid item xs={6} sm={3}>
              <StatCard bgcolor="#FEF3C7">
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 1 }}>
                  <Avatar sx={{ width: 40, height: 40, bgcolor: '#F59E0B' }}>
                    <MaintenanceIcon sx={{ color: '#FFF' }} />
                  </Avatar>
                </Box>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  {tableStats.maintenance + tableStats.reserved}
                </Typography>
                <Typography variant="body2" color="text.secondary">Reserved/Maintenance</Typography>
              </StatCard>
            </Grid>
          </Grid>
        )}

        {/* Filters */}
        {activeTab === 0 ? (
          <Box sx={{ mb: 3, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>Room Type</InputLabel>
              <Select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                label="Room Type"
              >
                <MenuItem value="all">All Types</MenuItem>
                <MenuItem value="single">Single</MenuItem>
                <MenuItem value="double">Double</MenuItem>
                <MenuItem value="suite">Suite</MenuItem>
                <MenuItem value="deluxe">Deluxe</MenuItem>
              </Select>
            </FormControl>
            
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>Status</InputLabel>
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                label="Status"
              >
                <MenuItem value="all">All Status</MenuItem>
                <MenuItem value="available">Available</MenuItem>
                <MenuItem value="occupied">Occupied</MenuItem>
                <MenuItem value="maintenance">Maintenance</MenuItem>
                <MenuItem value="cleaning">Cleaning</MenuItem>
              </Select>
            </FormControl>
          </Box>
        ) : (
          <Box sx={{ mb: 3, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>Status</InputLabel>
              <Select
                value={tableStatusFilter}
                onChange={(e) => setTableStatusFilter(e.target.value)}
                label="Status"
              >
                <MenuItem value="all">All Status</MenuItem>
                <MenuItem value="available">Available</MenuItem>
                <MenuItem value="occupied">Occupied</MenuItem>
                <MenuItem value="reserved">Reserved</MenuItem>
                <MenuItem value="maintenance">Maintenance</MenuItem>
              </Select>
            </FormControl>
            
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>Location</InputLabel>
              <Select
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                label="Location"
              >
                <MenuItem value="all">All Locations</MenuItem>
                <MenuItem value="indoor">Indoor</MenuItem>
                <MenuItem value="outdoor">Outdoor</MenuItem>
                <MenuItem value="terrace">Terrace</MenuItem>
              </Select>
            </FormControl>
          </Box>
        )}

        {/* Loading State */}
        {loading && <LinearProgress sx={{ borderRadius: 2, mb: 3 }} />}

        {/* Content */}
        {activeTab === 0 ? (
          // Rooms Section
          filteredRooms.length === 0 ? (
            <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 3 }}>
              <Avatar sx={{ width: 80, height: 80, mx: 'auto', mb: 2, bgcolor: '#F3F4F6' }}>
                <HotelIcon sx={{ fontSize: 40, color: '#9CA3AF' }} />
              </Avatar>
              <Typography variant="h6" sx={{ mb: 1, color: '#1F2937' }}>
                {searchQuery ? 'No matching rooms found' : 'No rooms added yet'}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                {searchQuery 
                  ? 'Try adjusting your search or filters'
                  : 'Add rooms to start managing your hotel'}
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleAddRoom}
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
                Add Room
              </Button>
            </Paper>
          ) : (
            <>
              {viewMode === 'card' ? renderRoomCardView() : renderRoomTableView()}
            </>
          )
        ) : (
          // Dining Tables Section
          filteredDiningTables.length === 0 ? (
            <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 3 }}>
              <Avatar sx={{ width: 80, height: 80, mx: 'auto', mb: 2, bgcolor: '#F3F4F6' }}>
                <TableRestaurantIcon sx={{ fontSize: 40, color: '#9CA3AF' }} />
              </Avatar>
              <Typography variant="h6" sx={{ mb: 1, color: '#1F2937' }}>
                {searchQuery ? 'No matching tables found' : 'No dining tables added yet'}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                {searchQuery 
                  ? 'Try adjusting your search or filters'
                  : 'Add dining tables to start managing your restaurant'}
              </Typography>
              <Button
                variant="contained"
                startIcon={<TableRestaurantIcon />}
                onClick={handleAddDiningTable}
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
                Add Dining Table
              </Button>
            </Paper>
          ) : (
            <>
              {viewMode === 'card' ? renderDiningTableCardView() : renderDiningTableTableView()}
            </>
          )
        )}

        {/* Pagination */}
        {(activeTab === 0 ? filteredRooms.length : filteredDiningTables.length) > 0 && (
          <TablePagination
            rowsPerPageOptions={[6, 12, 24]}
            component="div"
            count={activeTab === 0 ? filteredRooms.length : filteredDiningTables.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}
          />
        )}
      </Container>

      {/* Add/Edit Modal */}
      <Dialog 
        open={modalOpen} 
        onClose={() => setModalOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 3 }
        }}
      >
        <DialogTitle sx={{ pb: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            {isDiningTableModal 
              ? (editingDiningTable ? 'Edit Dining Table' : 'Add Dining Table')
              : (editingRoom ? 'Edit Room' : 'Add New Room')
            }
          </Typography>
        </DialogTitle>
        <DialogContent>
          {isDiningTableModal ? (
            // Dining Table Form
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
              <TextField
                label="Table Number"
                value={diningTableFormData.table_number}
                onChange={(e) => setDiningTableFormData({ ...diningTableFormData, table_number: e.target.value })}
                fullWidth
                size="small"
              />
              
              <TextField
                label="Capacity"
                type="number"
                value={diningTableFormData.capacity}
                onChange={(e) => setDiningTableFormData({ ...diningTableFormData, capacity: e.target.value })}
                fullWidth
                size="small"
                InputProps={{
                  startAdornment: <InputAdornment position="start"><PeopleIcon fontSize="small" /></InputAdornment>,
                }}
              />

              <FormControl size="small" fullWidth>
                <InputLabel>Location</InputLabel>
                <Select
                  value={diningTableFormData.location}
                  onChange={(e) => setDiningTableFormData({ ...diningTableFormData, location: e.target.value as any })}
                  label="Location"
                >
                  <MenuItem value="indoor">Indoor</MenuItem>
                  <MenuItem value="outdoor">Outdoor</MenuItem>
                  <MenuItem value="terrace">Terrace</MenuItem>
                </Select>
              </FormControl>

              <FormControl size="small" fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={diningTableFormData.status}
                  onChange={(e) => setDiningTableFormData({ ...diningTableFormData, status: e.target.value as any })}
                  label="Status"
                >
                  <MenuItem value="available">Available</MenuItem>
                  <MenuItem value="occupied">Occupied</MenuItem>
                  <MenuItem value="reserved">Reserved</MenuItem>
                  <MenuItem value="maintenance">Maintenance</MenuItem>
                </Select>
              </FormControl>

              <FormControlLabel
                control={
                  <Switch
                    checked={diningTableFormData.is_active}
                    onChange={(e) => setDiningTableFormData({ ...diningTableFormData, is_active: e.target.checked })}
                  />
                }
                label="Active"
              />
            </Box>
          ) : (
            // Room Form
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
              <TextField
                label="Room Number"
                value={formData.room_number}
                onChange={(e) => setFormData({ ...formData, room_number: e.target.value })}
                fullWidth
                size="small"
              />
              
              <FormControl size="small" fullWidth>
                <InputLabel>Room Type</InputLabel>
                <Select
                  value={formData.room_type}
                  onChange={(e) => setFormData({ ...formData, room_type: e.target.value as any })}
                  label="Room Type"
                >
                  <MenuItem value="single">Single</MenuItem>
                  <MenuItem value="double">Double</MenuItem>
                  <MenuItem value="suite">Suite</MenuItem>
                  <MenuItem value="deluxe">Deluxe</MenuItem>
                </Select>
              </FormControl>

              <TextField
                label="Price per Night (₹)"
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                fullWidth
                size="small"
                InputProps={{
                  startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                }}
              />

              <FormControl size="small" fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  label="Status"
                >
                  <MenuItem value="available">Available</MenuItem>
                  <MenuItem value="occupied">Occupied</MenuItem>
                  <MenuItem value="maintenance">Maintenance</MenuItem>
                  <MenuItem value="cleaning">Cleaning</MenuItem>
                </Select>
              </FormControl>

              <Typography variant="subtitle2" sx={{ mt: 1 }}>Amenities</Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.amenities.includes('wifi')}
                      onChange={() => handleAmenityToggle('wifi')}
                      size="small"
                    />
                  }
                  label="WiFi"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.amenities.includes('ac')}
                      onChange={() => handleAmenityToggle('ac')}
                      size="small"
                    />
                  }
                  label="AC"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.amenities.includes('tv')}
                      onChange={() => handleAmenityToggle('tv')}
                      size="small"
                    />
                  }
                  label="TV"
                />
              </Box>

              <FormControlLabel
                control={
                  <Switch
                    checked={formData.is_active}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  />
                }
                label="Active"
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setModalOpen(false)}>Cancel</Button>
          <Button 
            onClick={isDiningTableModal ? handleSaveDiningTable : handleSaveRoom}
            variant="contained"
            sx={{
              background: "linear-gradient(135deg, #2563EB 0%, #06B6D4 100%)",
              color: "#fff",
              fontWeight: 600,
              textTransform: "none",
            }}
          >
            {isDiningTableModal 
              ? (editingDiningTable ? 'Update' : 'Add') 
              : (editingRoom ? 'Update' : 'Add')
            }
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        PaperProps={{
          sx: { borderRadius: 3 }
        }}
      >
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>
            {roomToDelete 
              ? `Are you sure you want to delete Room ${roomToDelete.room_number}? This action cannot be undone.`
              : tableToDelete 
              ? `Are you sure you want to delete Table ${tableToDelete.table_number}? This action cannot be undone.`
              : 'Are you sure you want to delete this item?'
            }
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={roomToDelete ? confirmDeleteRoom : confirmDeleteDiningTable}
            variant="contained"
            color="error"
          >
            Delete
          </Button>
        </DialogActions>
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
    </Box>
  );
};

export default RoomManagementScreen;