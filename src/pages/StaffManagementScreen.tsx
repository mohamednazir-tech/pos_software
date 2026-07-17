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
  Slide,
  Snackbar,
  Alert,
  TablePagination,
  Switch,
  FormControlLabel,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Close as CloseIcon,
  Person as PersonIcon,
  Phone as PhoneIcon,
  Lock as LockIcon,
  Badge as BadgeIcon,
  AdminPanelSettings as AdminIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  People as PeopleIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
} from '@mui/icons-material';
import { styled, Theme } from '@mui/material/styles';
import { staffAPI } from '../services/api';

// Type Definitions
interface StaffMember {
  id: number;
  username: string;
  phone?: string;
  role: 'admin' | 'staff';
  is_active: boolean;
  created_at: string;
  password?: string;
}

interface RoleConfig {
  color: string;
  bgColor: string;
  icon: React.ElementType;
  label: string;
}

interface FormData {
  username: string;
  password: string;
  phone: string;
  role: 'admin' | 'staff';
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

const StaffCard = styled(Card, {
  shouldForwardProp: (prop) => prop !== 'rolecolor',
})<{ rolecolor?: string }>(({ theme, rolecolor }) => ({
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
    backgroundColor: rolecolor || theme.palette.primary.main,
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

const RoleChip = styled(Chip, {
  shouldForwardProp: (prop) => prop !== 'rolecolor',
})<{ rolecolor?: string }>(({ rolecolor }) => ({
  backgroundColor: rolecolor || '#6B7280',
  color: '#FFF',
  fontWeight: 600,
  '& .MuiChip-icon': {
    color: '#FFF',
  },
}));

const StaffManagementScreen: React.FC = () => {
  const theme = useTheme();
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [snackbar, setSnackbar] = useState<SnackbarState>({ open: false, message: '', severity: 'success' });
  const [page, setPage] = useState<number>(0);
  const [rowsPerPage, setRowsPerPage] = useState<number>(5);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
  const [staffToDelete, setStaffToDelete] = useState<StaffMember | null>(null);
  
  const [formData, setFormData] = useState<FormData>({
    username: '',
    password: '',
    phone: '',
    role: 'staff',
    is_active: true,
  });

  useEffect(() => {
    fetchStaff();
  }, []);

  const fetchStaff = async () => {
    try {
      setLoading(true);
      const data = await staffAPI.getAll();
      setStaff(data);
    } catch (error) {
      console.error('Error fetching staff:', error);
      setSnackbar({ open: true, message: 'Failed to load staff data', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  // Stats
  const stats = useMemo(() => ({
    total: staff.length,
    active: staff.filter(s => s.is_active).length,
    inactive: staff.filter(s => !s.is_active).length,
    admin: staff.filter(s => s.role === 'admin').length,
    staffCount: staff.filter(s => s.role === 'staff').length,
  }), [staff]);

  // Filter staff
  const filteredStaff = useMemo(() => {
    let filtered = [...staff];
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(s => 
        s.username.toLowerCase().includes(query) ||
        s.phone?.toLowerCase().includes(query) ||
        s.role.toLowerCase().includes(query)
      );
    }
    
    if (roleFilter !== 'all') {
      filtered = filtered.filter(s => s.role === roleFilter);
    }
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(s => 
        statusFilter === 'active' ? s.is_active : !s.is_active
      );
    }
    
    return filtered;
  }, [staff, searchQuery, roleFilter, statusFilter]);

  // Get role configuration
  const getRoleConfig = (role: 'admin' | 'staff'): RoleConfig => {
    const configs: Record<string, RoleConfig> = {
      admin: { color: '#8B5CF6', bgColor: '#F3E8FF', icon: AdminIcon, label: 'Admin' },
      staff: { color: '#10B981', bgColor: '#DCFCE7', icon: BadgeIcon, label: 'Staff' },
    };
    return configs[role] || configs.staff;
  };

  // Handlers
  const handleAddStaff = (): void => {
    setEditingStaff(null);
    setFormData({ username: '', password: '', phone: '', role: 'staff', is_active: true });
    setModalOpen(true);
  };

  const handleEditStaff = (staffMember: StaffMember): void => {
    setEditingStaff(staffMember);
    setFormData({ 
      username: staffMember.username, 
      password: '', 
      phone: staffMember.phone || '', 
      role: staffMember.role, 
      is_active: staffMember.is_active 
    });
    setModalOpen(true);
  };

  const handleDeleteStaff = (staffMember: StaffMember): void => {
    setStaffToDelete(staffMember);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async (): Promise<void> => {
    if (!staffToDelete) return;
    
    try {
      await staffAPI.delete(staffToDelete.id);
      await fetchStaff();
      setSnackbar({ open: true, message: 'Staff member deleted successfully', severity: 'success' });
    } catch (error) {
      console.error('Error deleting staff:', error);
      setSnackbar({ open: true, message: 'Failed to delete staff member', severity: 'error' });
    } finally {
      setDeleteDialogOpen(false);
      setStaffToDelete(null);
    }
  };

  const handleSaveStaff = async (): Promise<void> => {
    if (!formData.username || (!editingStaff && !formData.password) || !formData.role) {
      setSnackbar({ open: true, message: 'Please fill all required fields', severity: 'error' });
      return;
    }

    try {
      if (editingStaff) {
        await staffAPI.update(editingStaff.id, formData);
        setSnackbar({ open: true, message: 'Staff member updated successfully', severity: 'success' });
      } else {
        await staffAPI.create(formData);
        setSnackbar({ open: true, message: 'Staff member added successfully', severity: 'success' });
      }
      await fetchStaff();
      setModalOpen(false);
    } catch (error) {
      console.error('Error saving staff:', error);
      setSnackbar({ open: true, message: 'Failed to save staff member', severity: 'error' });
    }
  };

  const toggleStaffStatus = async (staffMember: StaffMember): Promise<void> => {
    try {
      await staffAPI.toggleStatus(staffMember.id, !staffMember.is_active);
      await fetchStaff();
      setSnackbar({ open: true, message: 'Staff status updated successfully', severity: 'success' });
    } catch (error) {
      console.error('Error toggling staff status:', error);
      setSnackbar({ open: true, message: 'Failed to update staff status', severity: 'error' });
    }
  };

  const handleChangePage = (_event: React.MouseEvent<HTMLButtonElement> | null, newPage: number): void => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>): void => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Get paginated data
  const paginatedStaff = filteredStaff.slice(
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
                Staff Management
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                {stats.total} {stats.total === 1 ? 'member' : 'members'} total
              </Typography>
            </Box>
            <Button
  variant="contained"
  startIcon={<AddIcon />}
  onClick={handleAddStaff}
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
  Add Staff Member
</Button>
          </Box>
        </Container>
      </StyledHeader>

      <Container maxWidth="xl">
        {/* Search Bar */}
        <SearchWrapper elevation={2}>
          <SearchIcon sx={{ color: '#9CA3AF', ml: 1 }} />
          <TextField
            fullWidth
            placeholder="Search staff by name, phone, or role..."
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
              label={`${filteredStaff.length} results`} 
              size="small" 
              sx={{ mr: 1 }}
            />
          )}
        </SearchWrapper>

        {/* Stats Cards */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={6} sm={3}>
            <StatCard bgcolor="#EEF2FF">
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 1 }}>
                <Avatar sx={{ width: 40, height: 40, bgcolor: '#6366F1' }}>
                  <PeopleIcon sx={{ color: '#FFF' }} />
                </Avatar>
              </Box>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>{stats.total}</Typography>
              <Typography variant="body2" color="text.secondary">Total Staff</Typography>
            </StatCard>
          </Grid>
          <Grid item xs={6} sm={3}>
            <StatCard bgcolor="#F0FDF4">
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 1 }}>
                <Avatar sx={{ width: 40, height: 40, bgcolor: '#10B981' }}>
                  <CheckCircleIcon sx={{ color: '#FFF' }} />
                </Avatar>
              </Box>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>{stats.active}</Typography>
              <Typography variant="body2" color="text.secondary">Active</Typography>
            </StatCard>
          </Grid>
          <Grid item xs={6} sm={3}>
            <StatCard bgcolor="#FEF2F2">
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 1 }}>
                <Avatar sx={{ width: 40, height: 40, bgcolor: '#EF4444' }}>
                  <CancelIcon sx={{ color: '#FFF' }} />
                </Avatar>
              </Box>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>{stats.inactive}</Typography>
              <Typography variant="body2" color="text.secondary">Inactive</Typography>
            </StatCard>
          </Grid>
          <Grid item xs={6} sm={3}>
            <StatCard bgcolor="#F3E8FF">
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 1 }}>
                <Avatar sx={{ width: 40, height: 40, bgcolor: '#8B5CF6' }}>
                  <AdminIcon sx={{ color: '#FFF' }} />
                </Avatar>
              </Box>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>{stats.admin}</Typography>
              <Typography variant="body2" color="text.secondary">Admins</Typography>
            </StatCard>
          </Grid>
        </Grid>

        {/* Filters */}
        <Box sx={{ mb: 3, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Role</InputLabel>
            <Select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              label="Role"
            >
              <MenuItem value="all">All Roles</MenuItem>
              <MenuItem value="admin">Admin</MenuItem>
              <MenuItem value="staff">Staff</MenuItem>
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
              <MenuItem value="active">Active</MenuItem>
              <MenuItem value="inactive">Inactive</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {/* Loading State */}
        {loading && <LinearProgress sx={{ borderRadius: 2, mb: 3 }} />}

        {/* Staff Grid */}
        {paginatedStaff.length === 0 ? (
          <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 3 }}>
            <Avatar sx={{ width: 80, height: 80, mx: 'auto', mb: 2, bgcolor: '#F3F4F6' }}>
              <PeopleIcon sx={{ fontSize: 40, color: '#9CA3AF' }} />
            </Avatar>
            <Typography variant="h6" sx={{ mb: 1, color: '#1F2937' }}>
              {searchQuery ? 'No matching staff found' : 'No staff members added yet'}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              {searchQuery 
                ? 'Try adjusting your search or filters'
                : 'Add staff members to help manage your shop'}
            </Typography>
            <Button
  variant="contained"
  startIcon={<AddIcon />}
  onClick={handleAddStaff}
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
  Add Staff Member
</Button>
          </Paper>
        ) : (
          <>
            <Grid container spacing={3}>
              {paginatedStaff.map((member) => {
                const roleConfig = getRoleConfig(member.role);
                const RoleIcon = roleConfig.icon;
                
                return (
                  <Grid item xs={12} sm={6} lg={4} key={member.id}>
                    <StaffCard rolecolor={roleConfig.color}>
                      <CardContent>
                        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Avatar 
                              sx={{ 
                                bgcolor: roleConfig.bgColor, 
                                color: roleConfig.color,
                                width: 48,
                                height: 48,
                              }}
                            >
                              {member.username.charAt(0).toUpperCase()}
                            </Avatar>
                            <Box>
                              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                {member.username}
                              </Typography>
                              <RoleChip
                                icon={<RoleIcon />}
                                label={roleConfig.label}
                                rolecolor={roleConfig.color}
                                size="small"
                              />
                            </Box>
                          </Box>
                          <Tooltip title={member.is_active ? 'Active' : 'Inactive'}>
                            <IconButton 
                              size="small"
                              onClick={() => toggleStaffStatus(member)}
                              sx={{ 
                                color: member.is_active ? '#10B981' : '#EF4444',
                                '&:hover': { 
                                  bgcolor: member.is_active ? alpha('#10B981', 0.1) : alpha('#EF4444', 0.1) 
                                }
                              }}
                            >
                              {member.is_active ? <CheckCircleIcon /> : <CancelIcon />}
                            </IconButton>
                          </Tooltip>
                        </Box>

                        {member.phone && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <PhoneIcon sx={{ fontSize: 16, color: '#9CA3AF' }} />
                            <Typography variant="body2" color="text.secondary">
                              {member.phone}
                            </Typography>
                          </Box>
                        )}

                        {member.created_at && (
                          <Box sx={{ mt: 1 }}>
                            <Typography variant="caption" color="text.secondary">
                              Joined: {new Date(member.created_at).toLocaleDateString()}
                            </Typography>
                          </Box>
                        )}
                      </CardContent>
                      
                      <Divider />
                      
                      <CardActions sx={{ justifyContent: 'flex-end', gap: 1, px: 2, py: 1.5 }}>
                        <Tooltip title="Edit">
                          <IconButton 
                            size="small" 
                            onClick={() => handleEditStaff(member)}
                            sx={{ color: roleConfig.color }}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete">
                          <IconButton 
                            size="small" 
                            onClick={() => handleDeleteStaff(member)}
                            sx={{ color: '#EF4444' }}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </CardActions>
                    </StaffCard>
                  </Grid>
                );
              })}
            </Grid>

            {/* Pagination */}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
              <TablePagination
                component="div"
                count={filteredStaff.length}
                page={page}
                onPageChange={handleChangePage}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={handleChangeRowsPerPage}
                rowsPerPageOptions={[5, 10, 25]}
              />
            </Box>
          </>
        )}

        {/* Add/Edit Dialog */}
        <Dialog 
          open={modalOpen} 
          onClose={() => setModalOpen(false)}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: 2,
            }
          }}
        >
          <DialogTitle>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6">
                {editingStaff ? 'Edit Staff Member' : 'Add New Staff Member'}
              </Typography>
              <IconButton onClick={() => setModalOpen(false)} size="small">
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>
          
          <DialogContent dividers>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
              <TextField
                label="Username *"
                fullWidth
                value={formData.username}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, username: e.target.value })}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonIcon sx={{ color: '#9CA3AF' }} />
                    </InputAdornment>
                  ),
                }}
                required
              />
              
              <TextField
                label={editingStaff ? 'New Password (optional)' : 'Password *'}
                type="password"
                fullWidth
                value={formData.password}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, password: e.target.value })}
                placeholder={editingStaff ? "Leave empty to keep current" : "Enter password"}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockIcon sx={{ color: '#9CA3AF' }} />
                    </InputAdornment>
                  ),
                }}
              />
              
              <TextField
                label="Phone"
                fullWidth
                value={formData.phone}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, phone: e.target.value })}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PhoneIcon sx={{ color: '#9CA3AF' }} />
                    </InputAdornment>
                  ),
                }}
              />
              
              <FormControl fullWidth>
                <InputLabel>Role *</InputLabel>
                <Select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value as 'admin' | 'staff' })}
                  label="Role *"
                >
                  <MenuItem value="staff">
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <BadgeIcon sx={{ color: '#10B981' }} />
                      <span>Staff</span>
                    </Box>
                  </MenuItem>
                  <MenuItem value="admin">
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <AdminIcon sx={{ color: '#8B5CF6' }} />
                      <span>Admin</span>
                    </Box>
                  </MenuItem>
                </Select>
              </FormControl>
              
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.is_active}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, is_active: e.target.checked })}
                    color="success"
                  />
                }
                label="Account Active"
              />
            </Box>
          </DialogContent>
          
          <DialogActions sx={{ p: 2.5, gap: 1 }}>
            <Button onClick={() => setModalOpen(false)} variant="outlined" color="inherit">
              Cancel
            </Button>
            <Button 
              onClick={handleSaveStaff} 
              variant="contained"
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
              {editingStaff ? 'Update' : 'Add'} Staff
            </Button>
          </DialogActions>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog
          open={deleteDialogOpen}
          onClose={() => setDeleteDialogOpen(false)}
        >
          <DialogTitle>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <DeleteIcon sx={{ color: '#EF4444' }} />
              <Typography variant="h6">Delete Staff Member</Typography>
            </Box>
          </DialogTitle>
          <DialogContent>
            <Typography variant="body1">
              Are you sure you want to delete "{staffToDelete?.username}"? This action cannot be undone.
            </Typography>
          </DialogContent>
          <DialogActions sx={{ p: 2, gap: 1 }}>
            <Button onClick={() => setDeleteDialogOpen(false)} variant="outlined" color="inherit">
              Cancel
            </Button>
            <Button
              onClick={confirmDelete}
              variant="contained"
              sx={{ bgcolor: '#EF4444', '&:hover': { bgcolor: '#DC2626' } }}
              startIcon={<DeleteIcon />}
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
      </Container>
    </Box>
  );
};

export default StaffManagementScreen;