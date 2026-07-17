import { useEffect, useState } from 'react';
import { Description as DescriptionIcon, CurrencyRupee as CurrencyRupeeIcon, Restaurant as RestaurantIcon, People as PeopleIcon, CalendarToday as CalendarTodayIcon, PhoneAndroid as PhoneAndroidIcon, Settings as SettingsIcon, CreditCard as CreditCardIcon } from '@mui/icons-material';
import { dashboardAPI, menuAPI, staffAPI, ordersAPI } from '../services/api';
import '../styles/Dashboard.css';

interface DashboardStats {
  totalOrders: number;
  todaySales: number;
  totalMenuItems: number;
  totalStaff: number;
  cashSales: number;
  upiSales: number;
  cardSales: number;
}

const AdminDashboardScreen = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalOrders: 0,
    todaySales: 0,
    totalMenuItems: 0,
    totalStaff: 0,
    cashSales: 0,
    upiSales: 0,
    cardSales: 0,
  });
  const [greeting, setGreeting] = useState('');
  const [userName, setUserName] = useState('Admin');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 17) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');
    
    // Load user name from localStorage
    try {
      const userStr = localStorage.getItem('user');
      if (userStr) {
        const userData = JSON.parse(userStr);
        setUserName(userData.username || 'Admin');
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // Fetch all data in parallel
      const [statsResponse, menuResponse, staffResponse, ordersResponse] = await Promise.all([
        dashboardAPI.getStats().catch(() => ({ todaySales: 0, cashSales: 0, upiSales: 0, cardSales: 0 })),
        menuAPI.getAll().catch(() => []),
        staffAPI.getAll().catch(() => []),
        ordersAPI.getAll().catch(() => []),
      ]);

      // Handle different response structures
      const statsData = statsResponse || { todaySales: 0, cashSales: 0, upiSales: 0, cardSales: 0 };
      const menuData = Array.isArray(menuResponse) ? menuResponse : (menuResponse?.menu || menuResponse?.data || []);
      const staffData = Array.isArray(staffResponse) ? staffResponse : (staffResponse?.staff || staffResponse?.data || []);
      const ordersData = Array.isArray(ordersResponse) ? ordersResponse : (ordersResponse?.orders || ordersResponse?.data || []);

      // Calculate today's orders
      const today = new Date().toDateString();
      const todayOrders = ordersData.filter((order: any) => 
        new Date(order.created_at || order.order_date).toDateString() === today
      );

      setStats({
        totalOrders: todayOrders.length,
        todaySales: statsData.todaySales || 0,
        totalMenuItems: menuData.length || 0,
        totalStaff: staffData.length || 0,
        cashSales: statsData.cashSales || 0,
        upiSales: statsData.upiSales || 0,
        cardSales: statsData.cardSales || 0,
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setStats({
        totalOrders: 0,
        todaySales: 0,
        totalMenuItems: 0,
        totalStaff: 0,
        cashSales: 0,
        upiSales: 0,
        cardSales: 0,
      });
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return `₹${amount.toLocaleString()}`;
  };

  const StatCard = ({ title, value, icon, color }: { title: string; value: string | number; icon: React.ReactNode; color: string }) => (
    <div className="stat-card" style={{ borderLeftColor: color }}>
      <div className="stat-icon-container" style={{ backgroundColor: `${color}15` }}>
        <span className="stat-icon">{icon}</span>
      </div>
      <div className="stat-content">
        <div className="stat-value">{value}</div>
        <div className="stat-title">{title}</div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="dashboard-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '50vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '24px', color: '#6366F1', marginBottom: '16px' }}>Loading dashboard...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* Header */}
      <div className="header">
        <div className="header-content">
          <div className="header-left">
            <h1 className="greeting">{greeting},</h1>
            <h2 className="user-name">{userName}!</h2>
            <p className="header-subtitle">Welcome to your dashboard</p>
          </div>
          <div className="header-avatar">
            <span className="avatar-text">{userName.charAt(0).toUpperCase()}</span>
          </div>
        </div>
      </div>

      {/* Date and Time */}
      <div className="date-container">
        <span className="date-icon"><CalendarTodayIcon /></span>
        <span className="date-text">
          {new Date().toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </span>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <StatCard
          title="Today's Orders"
          value={stats.totalOrders}
          icon={<DescriptionIcon />}
          color="#6366F1"
        />
        <StatCard
          title="Today's Sales"
          value={formatCurrency(stats.todaySales)}
          icon={<CurrencyRupeeIcon />}
          color="#10B981"
        />
        <StatCard
          title="Menu Items"
          value={stats.totalMenuItems}
          icon={<RestaurantIcon />}
          color="#F59E0B"
        />
        <StatCard
          title="Staff Members"
          value={stats.totalStaff}
          icon={<PeopleIcon />}
          color="#8B5CF6"
        />
      </div>

      {/* Sales Breakdown */}
      <div className="section">
        <div className="section-header">
          <h3 className="section-title">Sales Breakdown</h3>
          <a href="/orders" className="see-all-text">View Details</a>
        </div>
        
        <div className="sales-container">
          <div className="sales-card" style={{ backgroundColor: '#DCFCE7' }}>
            <div className="sales-icon-container">
              <span className="sales-icon"><CurrencyRupeeIcon /></span>
            </div>
            <div className="sales-info">
              <div className="sales-amount">{formatCurrency(stats.cashSales)}</div>
              <div className="sales-label">Cash Sales</div>
            </div>
            <div className="sales-percentage" style={{ backgroundColor: '#10B981' }}>
              <span className="percentage-text">
                {stats.todaySales ? Math.round((stats.cashSales / stats.todaySales) * 100) : 0}%
              </span>
            </div>
          </div>
          
          <div className="sales-card" style={{ backgroundColor: '#E0F2FE' }}>
            <div className="sales-icon-container">
              <span className="sales-icon"><PhoneAndroidIcon /></span>
            </div>
            <div className="sales-info">
              <div className="sales-amount">{formatCurrency(stats.upiSales)}</div>
              <div className="sales-label">UPI Sales</div>
            </div>
            <div className="sales-percentage" style={{ backgroundColor: '#0EA5E9' }}>
              <span className="percentage-text">
                {stats.todaySales ? Math.round((stats.upiSales / stats.todaySales) * 100) : 0}%
              </span>
            </div>
          </div>

          <div className="sales-card" style={{ backgroundColor: '#F3E8FF' }}>
            <div className="sales-icon-container">
              <span className="sales-icon"><CreditCardIcon /></span>
            </div>
            <div className="sales-info">
              <div className="sales-amount">{formatCurrency(stats.cardSales)}</div>
              <div className="sales-label">Card Sales</div>
            </div>
            <div className="sales-percentage" style={{ backgroundColor: '#8B5CF6' }}>
              <span className="percentage-text">
                {stats.todaySales ? Math.round((stats.cardSales / stats.todaySales) * 100) : 0}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="section">
        <h3 className="section-title">Quick Actions</h3>
        <div className="quick-actions-grid">
          <a href="/menu" className="quick-action-button">
            <span className="quick-action-icon"><RestaurantIcon /></span>
            <span className="quick-action-text">Menu</span>
          </a>
          <a href="/orders" className="quick-action-button">
            <span className="quick-action-icon"><DescriptionIcon /></span>
            <span className="quick-action-text">Orders</span>
          </a>
          <a href="/staff" className="quick-action-button">
            <span className="quick-action-icon"><PeopleIcon /></span>
            <span className="quick-action-text">Staff</span>
          </a>
          <a href="/settings" className="quick-action-button">
            <span className="quick-action-icon"><SettingsIcon /></span>
            <span className="quick-action-text">Settings</span>
          </a>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardScreen;
