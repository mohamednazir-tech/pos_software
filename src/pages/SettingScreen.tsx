import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  TextField,
  Button,
  IconButton,
  Divider,
  LinearProgress,
  Avatar,
  Tabs,
  Tab,
  Card,
  CardContent,
  Alert,
  AlertTitle,
  Snackbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Tooltip,
  useTheme,
  alpha,
  InputAdornment,
  Stack,
  Grid,
} from '@mui/material';
import { authAPI } from '../services/api';
import {
  Person as PersonIcon,
  Security as SecurityIcon,
  Settings as SettingsIcon,
  Save as SaveIcon,
  Logout as LogoutIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  Lock as LockIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Receipt as ReceiptIcon,
  Business as BusinessIcon,
} from '@mui/icons-material';
import { styled, Theme } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';
import { clearAllAuthData } from '../services/authService';

// Type Definitions
interface User {
  username: string;
  role: string;
}

interface FormData {
  username: string;
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

interface BillingData {
  storeName: string;
  address: string;
  phone: string;
  email: string;
  taxRate: string;
  gstNumber: string;
}

interface Errors {
  username: string;
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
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

const ProfileCard = styled(Paper)(({ theme }: { theme: Theme }) => ({
  marginTop: '-30px',
  padding: theme.spacing(3),
  borderRadius: theme.spacing(2),
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(2),
  boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
  marginBottom: theme.spacing(3),
}));

const SettingsCard = styled(Card)(({ theme }: { theme: Theme }) => ({
  borderRadius: theme.spacing(2),
  marginBottom: theme.spacing(2),
  boxShadow: '0 2px 12px rgba(0,0,0,0.05)',
  border: `1px solid ${theme.palette.divider}`,
}));

const StyledTab = styled(Tab)(({ theme }: { theme: Theme }) => ({
  textTransform: 'none',
  fontWeight: 600,
  minHeight: 48,
  '&.Mui-selected': {
    color: '#6366F1',
  },
}));

const SaveButton = styled(Button)(({ theme }: { theme: Theme }) => ({
  background: 'linear-gradient(135deg, #2563EB 0%, #06B6D4 100%)',
  color: '#FFF',
  padding: theme.spacing(1.5, 4),
  borderRadius: '14px',
  fontWeight: 600,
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
  '&:disabled': {
    opacity: 0.6,
    transform: 'none',
  },
}));

const LogoutButton = styled(Button)(({ theme }: { theme: Theme }) => ({
  backgroundColor: '#FEF2F2',
  color: '#EF4444',
  padding: theme.spacing(1.5, 4),
  borderRadius: theme.spacing(2),
  fontWeight: 600,
  border: `1px solid #FEE2E2`,
  '&:hover': {
    backgroundColor: '#FEE2E2',
  },
}));

const SettingsScreen: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [loading, setLoading] = useState<boolean>(false);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [isLoggingOut, setIsLoggingOut] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<number>(0);
  const [showCurrentPassword, setShowCurrentPassword] = useState<boolean>(false);
  const [showNewPassword, setShowNewPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState<boolean>(false);
  const [snackbar, setSnackbar] = useState<SnackbarState>({ open: false, message: '', severity: 'success' });
  const [currentUser, setCurrentUser] = useState<User>({
    username: 'Admin',
    role: 'admin',
  });
  
  const [formData, setFormData] = useState<FormData>({
    username: 'Admin',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [billingData, setBillingData] = useState<BillingData>({
    storeName: 'The Kodai Heaven',
    address: '',
    phone: '',
    email: '',
    taxRate: '18',
    gstNumber: '',
  });

  const [errors, setErrors] = useState<Errors>({
    username: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    // Load user data from localStorage
    const loadUser = (): void => {
      setLoading(true);
      try {
        const userStr = localStorage.getItem('user');
        if (userStr) {
          const userData = JSON.parse(userStr);
          setCurrentUser({
            username: userData.username || 'Admin',
            role: userData.role || 'admin',
          });
          setFormData(prev => ({
            ...prev,
            username: userData.username || 'Admin',
          }));
        }

        // Load billing data from localStorage
        const billingStr = localStorage.getItem('billingSettings');
        if (billingStr) {
          const billingSettings = JSON.parse(billingStr);
          setBillingData(billingSettings);
        }
      } catch (error) {
        console.error('Error loading user data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadUser();
  }, []);

  const validateForm = (): boolean => {
    const newErrors: Errors = { ...errors };
    let isValid = true;

    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
      isValid = false;
    } else if (formData.username.length < 3) {
      newErrors.username = 'Username must be at least 3 characters';
      isValid = false;
    } else {
      newErrors.username = '';
    }

    if (formData.newPassword && !formData.currentPassword) {
      newErrors.currentPassword = 'Current password is required to change password';
      isValid = false;
    } else {
      newErrors.currentPassword = '';
    }

    if (formData.newPassword && formData.newPassword.length < 6) {
      newErrors.newPassword = 'Password must be at least 6 characters';
      isValid = false;
    } else {
      newErrors.newPassword = '';
    }

    if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
      isValid = false;
    } else {
      newErrors.confirmPassword = '';
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleUpdateProfile = async (): Promise<void> => {
    if (!validateForm()) {
      return;
    }

    if (formData.username === currentUser.username && !formData.newPassword) {
      setSnackbar({
        open: true,
        message: 'No changes detected. Please make some changes before saving.',
        severity: 'info',
      });
      return;
    }

    setIsUpdating(true);
    try {
      // Call the real API to update profile
      const response = await authAPI.profile.update({
        username: formData.username !== currentUser.username ? formData.username : undefined,
        currentPassword: formData.newPassword ? formData.currentPassword : undefined,
        newPassword: formData.newPassword || undefined
      });
      
      setSnackbar({
        open: true,
        message: response.message || (formData.newPassword 
          ? 'Username and password updated successfully! Please login again.'
          : 'Username updated successfully!'),
        severity: 'success',
      });
      
      // If password was changed, clear tokens and redirect to login
      if (formData.newPassword && response.requireReauth) {
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        
        setTimeout(() => {
          window.location.href = '/login';
        }, 2000);
      } else if (response.user) {
        // Update current user data if username changed
        localStorage.setItem('user', JSON.stringify(response.user));
        setCurrentUser(response.user);
      }
      
      setFormData(prev => ({
        ...prev,
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      }));
    } catch (error: any) {
      setSnackbar({
        open: true,
        message: error.response?.data?.error || 'Failed to update profile. Please try again.',
        severity: 'error',
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleSaveBilling = async (): Promise<void> => {
    setIsUpdating(true);
    try {
      // Save billing data to localStorage
      localStorage.setItem('billingSettings', JSON.stringify(billingData));
      
      setSnackbar({
        open: true,
        message: 'Billing settings saved successfully!',
        severity: 'success',
      });
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Failed to save billing settings. Please try again.',
        severity: 'error',
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleLogout = async (): Promise<void> => {
    setIsLoggingOut(true);
    try {
      // Clear all authentication data
      await clearAllAuthData();
      localStorage.removeItem('user');
      
      // Use window.location for immediate navigation (bypasses React Router)
      window.location.href = '/login';
    } catch (error) {
      // Even if there's an error, try to navigate
      window.location.href = '/login';
    }
  };

  const renderTabPanel = (index: number): React.ReactNode => {
    return (
      <Box role="tabpanel" hidden={activeTab !== index} sx={{ py: 2 }}>
        {activeTab === 0 && (
          <SettingsCard>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3, pb: 2, borderBottom: `1px solid ${theme.palette.divider}` }}>
                <PersonIcon sx={{ color: '#6366F1' }} />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Profile Information
                </Typography>
              </Box>

              <TextField
                fullWidth
                label="Username"
                value={formData.username}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, username: e.target.value })}
                error={!!errors.username}
                helperText={errors.username}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonIcon sx={{ color: '#9CA3AF' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{ mb: 2 }}
              />

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 2, p: 2, bgcolor: '#F3F4F6', borderRadius: 2 }}>
                <InfoIcon sx={{ color: '#6366F1', fontSize: 20 }} />
                <Typography variant="body2" color="text.secondary">
                  Changes to your profile will be saved immediately.
                </Typography>
              </Box>
            </CardContent>
          </SettingsCard>
        )}

        {activeTab === 1 && (
          <SettingsCard>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3, pb: 2, borderBottom: `1px solid ${theme.palette.divider}` }}>
                <SecurityIcon sx={{ color: '#6366F1' }} />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Security Settings
                </Typography>
              </Box>

              <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
                <AlertTitle>Password Change</AlertTitle>
                Leave password fields empty if you don't want to change your password.
              </Alert>

              <TextField
                fullWidth
                label="Current Password"
                type={showCurrentPassword ? 'text' : 'password'}
                value={formData.currentPassword}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, currentPassword: e.target.value })}
                error={!!errors.currentPassword}
                helperText={errors.currentPassword}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockIcon sx={{ color: '#9CA3AF' }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowCurrentPassword(!showCurrentPassword)} edge="end">
                        {showCurrentPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{ mb: 2 }}
              />

              <TextField
                fullWidth
                label="New Password"
                type={showNewPassword ? 'text' : 'password'}
                value={formData.newPassword}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, newPassword: e.target.value })}
                error={!!errors.newPassword}
                helperText={errors.newPassword}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockIcon sx={{ color: '#9CA3AF' }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowNewPassword(!showNewPassword)} edge="end">
                        {showNewPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{ mb: 2 }}
              />

              <TextField
                fullWidth
                label="Confirm Password"
                type={showConfirmPassword ? 'text' : 'password'}
                value={formData.confirmPassword}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, confirmPassword: e.target.value })}
                error={!!errors.confirmPassword}
                helperText={errors.confirmPassword}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockIcon sx={{ color: '#9CA3AF' }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)} edge="end">
                        {showConfirmPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </CardContent>
          </SettingsCard>
        )}

        {activeTab === 2 && (
          <SettingsCard>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3, pb: 2, borderBottom: `1px solid ${theme.palette.divider}` }}>
                <ReceiptIcon sx={{ color: '#6366F1' }} />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Billing & Invoice Settings
                </Typography>
              </Box>

              <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
                <AlertTitle>Billing Information</AlertTitle>
                Configure your store details for invoices and receipts.
              </Alert>

              <TextField
                fullWidth
                label="Store Name"
                value={billingData.storeName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setBillingData({ ...billingData, storeName: e.target.value })}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <BusinessIcon sx={{ color: '#9CA3AF' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{ mb: 2 }}
              />

              <TextField
                fullWidth
                label="Address"
                multiline
                rows={2}
                value={billingData.address}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setBillingData({ ...billingData, address: e.target.value })}
                sx={{ mb: 2 }}
              />

              <TextField
                fullWidth
                label="Phone Number"
                value={billingData.phone}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setBillingData({ ...billingData, phone: e.target.value })}
                sx={{ mb: 2 }}
              />

              <TextField
                fullWidth
                label="Email"
                type="email"
                value={billingData.email}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setBillingData({ ...billingData, email: e.target.value })}
                sx={{ mb: 2 }}
              />

              <TextField
                fullWidth
                label="Tax Rate (%)"
                type="number"
                value={billingData.taxRate}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setBillingData({ ...billingData, taxRate: e.target.value })}
                InputProps={{
                  inputProps: { min: 0, max: 100, step: 0.1 },
                }}
                sx={{ mb: 2 }}
              />

              <TextField
                fullWidth
                label="GST Number"
                value={billingData.gstNumber}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setBillingData({ ...billingData, gstNumber: e.target.value })}
                helperText="Enter your GSTIN for tax invoices"
                sx={{ mb: 2 }}
              />
            </CardContent>
          </SettingsCard>
        )}
      </Box>
    );
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <LinearProgress sx={{ borderRadius: 2 }} />
      </Container>
    );
  }

  return (
    <Box sx={{ bgcolor: '#F9FAFB', minHeight: '100vh', pb: 4 }}>
      {/* Header */}
      <StyledHeader>
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box>
              <Typography variant="h4" sx={{ color: '#FFF', fontWeight: 700, mb: 0.5 }}>
                Settings
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                Manage your account preferences
              </Typography>
            </Box>
            <Avatar
              sx={{
                bgcolor: 'rgba(255,255,255,0.2)',
                width: 56,
                height: 56,
                border: '2px solid rgba(255,255,255,0.3)',
              }}
            >
              <SettingsIcon sx={{ color: '#FFF', fontSize: 30 }} />
            </Avatar>
          </Box>
        </Container>
      </StyledHeader>

      <Container maxWidth="lg">
        {/* Profile Card */}
        <ProfileCard elevation={0}>
          <Avatar
            sx={{
              width: 72,
              height: 72,
              bgcolor: '#EEF2FF',
              color: '#6366F1',
              fontSize: 32,
              fontWeight: 700,
            }}
          >
            {currentUser.username?.charAt(0).toUpperCase() || 'U'}
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, color: '#1F2937' }}>
              {currentUser.username}
            </Typography>
            <Typography variant="body2" sx={{ color: '#6B7280' }}>
              {currentUser.role === 'admin' ? 'Administrator' : 'Staff Member'}
            </Typography>
          </Box>
        </ProfileCard>

        {/* Tabs */}
        <Box sx={{ mb: 3 }}>
          <Tabs
            value={activeTab}
            onChange={(_event: React.SyntheticEvent, newValue: number) => setActiveTab(newValue)}
            sx={{
              bgcolor: '#FFF',
              borderRadius: 2,
              boxShadow: '0 2px 12px rgba(0,0,0,0.05)',
              border: `1px solid ${theme.palette.divider}`,
              '& .MuiTabs-indicator': {
                backgroundColor: '#6366F1',
                height: 3,
                borderRadius: '3px 3px 0 0',
              },
            }}
          >
            <StyledTab
              icon={<PersonIcon />}
              label="Profile"
              iconPosition="start"
            />
            <StyledTab
              icon={<SecurityIcon />}
              label="Security"
              iconPosition="start"
            />
            <StyledTab
              icon={<ReceiptIcon />}
              label="Billing"
              iconPosition="start"
            />
          </Tabs>
        </Box>

        {/* Tab Panels */}
        {renderTabPanel(0)}
        {renderTabPanel(1)}
        {renderTabPanel(2)}

        {/* Action Buttons */}
        <Stack direction="row" spacing={2} sx={{ mt: 3, mb: 3 }}>
          <SaveButton
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={activeTab === 2 ? handleSaveBilling : handleUpdateProfile}
            disabled={isUpdating}
            sx={{ flex: 1 }}
          >
            {isUpdating ? 'Saving...' : activeTab === 2 ? 'Save Billing' : 'Save Changes'}
          </SaveButton>
        </Stack>

        {/* Warning Card */}
        <Paper
          sx={{
            p: 2,
            mb: 3,
            bgcolor: '#FEF3C7',
            borderRadius: 2,
            display: 'flex',
            alignItems: 'flex-start',
            gap: 2,
          }}
        >
          <WarningIcon sx={{ color: '#F59E0B', mt: 0.5 }} />
          <Typography variant="body2" sx={{ color: '#92400E' }}>
            Changing your password will log you out of all devices and require you to login again.
          </Typography>
        </Paper>

        {/* Logout Button */}
        <LogoutButton
          fullWidth
          startIcon={<LogoutIcon />}
          onClick={() => setLogoutDialogOpen(true)}
          disabled={isLoggingOut}
        >
          {isLoggingOut ? 'Logging out...' : 'Logout'}
        </LogoutButton>

        {/* Version */}
        <Box sx={{ textAlign: 'center', mt: 4 }}>
          <Typography variant="caption" sx={{ color: '#9CA3AF' }}>
            App Version 1.0.0
          </Typography>
        </Box>

        {/* Logout Confirmation Dialog */}
        <Dialog
          open={logoutDialogOpen}
          onClose={() => setLogoutDialogOpen(false)}
        >
          <DialogTitle>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <LogoutIcon sx={{ color: '#EF4444' }} />
              <Typography variant="h6">Logout</Typography>
            </Box>
          </DialogTitle>
          <DialogContent>
            <DialogContentText>
              Are you sure you want to logout? You will need to login again to access your account.
            </DialogContentText>
          </DialogContent>
          <DialogActions sx={{ p: 2, gap: 1 }}>
            <Button onClick={() => setLogoutDialogOpen(false)} variant="outlined" color="inherit">
              Cancel
            </Button>
            <Button
              onClick={handleLogout}
              variant="contained"
              sx={{ bgcolor: '#EF4444', '&:hover': { bgcolor: '#DC2626' } }}
              startIcon={<LogoutIcon />}
            >
              Logout
            </Button>
          </DialogActions>
        </Dialog>

        {/* Snackbar */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={4000}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert
            onClose={() => setSnackbar({ ...snackbar, open: false })}
            severity={snackbar.severity}
            sx={{ width: '100%', borderRadius: 2 }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Container>
    </Box>
  );
};

export default SettingsScreen;