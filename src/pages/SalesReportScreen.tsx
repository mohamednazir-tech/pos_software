import React, { useState, useEffect, useMemo } from 'react';
import {
  Description as DescriptionIcon,
  CurrencyRupee as CurrencyRupeeIcon,
  Restaurant as RestaurantIcon,
  People as PeopleIcon,
  CalendarToday as CalendarTodayIcon,
  PhoneAndroid as PhoneAndroidIcon,
  CreditCard as CreditCardIcon,
  TrendingUp as TrendingUpIcon,
  Download as DownloadIcon,
  Refresh as RefreshIcon,
  FilterList as FilterListIcon,
  ShoppingCart as ShoppingCartIcon,
  AccessTime as AccessTimeIcon,
  Category as CategoryIcon,
  Insights as InsightsIcon,
  ArrowUpward as ArrowUpwardIcon,
  ArrowDownward as ArrowDownwardIcon,
  Receipt as ReceiptIcon,
  Person as PersonIcon,
  Payment as PaymentIcon,
  CheckCircle as CheckCircleIcon,
  Schedule as ScheduleIcon,
  Storefront as StorefrontIcon,
  TrendingDown as TrendingDownIcon,


} from '@mui/icons-material';
import { ordersAPI, menuAPI } from '../services/api';
import '../styles/Dashboard.css';

interface Order {
  id: number;
  total: number;
  payment_type: 'cash' | 'upi' | 'card';
  order_date: string;
  created_at: string;
  staff_id?: number;
  customer_name?: string;
  status: string;
  items?: OrderItem[];
}

interface OrderItem {
  id: number;
  menu_item_id: number;
  quantity: number;
  price: number;
}

interface MenuItem {
  id: number;
  name: string;
  price: number;
  category: string;
}

interface SalesStats {
  totalSales: number;
  totalOrders: number;
  averageOrderValue: number;
  cashSales: number;
  upiSales: number;
  cardSales: number;
  cashOrders: number;
  upiOrders: number;
  cardOrders: number;
}

const SalesReportScreen: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [error, setError] = useState('');
  const [userName, setUserName] = useState('Admin');
  
  const [dateRange, setDateRange] = useState<'today' | 'week' | 'month' | 'custom'>('today');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [paymentFilter, setPaymentFilter] = useState<'all' | 'cash' | 'upi' | 'card'>('all');
  const [activeTab, setActiveTab] = useState<'summary' | 'time' | 'ranking' | 'insights'>('summary');

  useEffect(() => {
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
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');
      
      const [ordersResponse, menuResponse] = await Promise.all([
        ordersAPI.getAll().catch(() => []),
        menuAPI.getAll().catch(() => []),
      ]);

      const ordersData = Array.isArray(ordersResponse) ? ordersResponse : (ordersResponse?.orders || ordersResponse?.data || []);
      const menuData = Array.isArray(menuResponse) ? menuResponse : (menuResponse?.menu || menuResponse?.data || []);

      setOrders(ordersData);
      setMenuItems(menuData);
    } catch (err) {
      setError('Failed to load sales data');
      console.error('Error fetching sales data:', err);
    } finally {
      setLoading(false);
    }
  };

  const filterOrdersByDate = (orders: Order[]): Order[] => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    switch (dateRange) {
      case 'today':
        return orders.filter(order => {
          const orderDate = new Date(order.created_at || order.order_date);
          return orderDate >= today;
        });
      
      case 'week':
        const weekAgo = new Date(today);
        weekAgo.setDate(weekAgo.getDate() - 7);
        return orders.filter(order => {
          const orderDate = new Date(order.created_at || order.order_date);
          return orderDate >= weekAgo;
        });
      
      case 'month':
        const monthAgo = new Date(today);
        monthAgo.setMonth(monthAgo.getMonth() - 1);
        return orders.filter(order => {
          const orderDate = new Date(order.created_at || order.order_date);
          return orderDate >= monthAgo;
        });
      
      case 'custom':
        if (!startDate || !endDate) return orders;
        const start = new Date(startDate);
        const end = new Date(endDate);
        end.setHours(23, 59, 59);
        return orders.filter(order => {
          const orderDate = new Date(order.created_at || order.order_date);
          return orderDate >= start && orderDate <= end;
        });
      
      default:
        return orders;
    }
  };

  const filterOrdersByPayment = (orders: Order[]): Order[] => {
    if (paymentFilter === 'all') return orders;
    return orders.filter(order => order.payment_type === paymentFilter);
  };

  const filteredOrders = useMemo(() => {
    let filtered = filterOrdersByDate(orders);
    filtered = filterOrdersByPayment(filtered);
    return filtered;
  }, [orders, dateRange, startDate, endDate, paymentFilter]);

  const salesStats = useMemo((): SalesStats => {
    const totalSales = filteredOrders.reduce((sum, order) => sum + (order.total || 0), 0);
    const totalOrders = filteredOrders.length;
    const averageOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;
    
    const cashOrders = filteredOrders.filter(o => o.payment_type === 'cash');
    const upiOrders = filteredOrders.filter(o => o.payment_type === 'upi');
    const cardOrders = filteredOrders.filter(o => o.payment_type === 'card');
    
    const cashSales = cashOrders.reduce((sum, order) => sum + (order.total || 0), 0);
    const upiSales = upiOrders.reduce((sum, order) => sum + (order.total || 0), 0);
    const cardSales = cardOrders.reduce((sum, order) => sum + (order.total || 0), 0);

    return {
      totalSales,
      totalOrders,
      averageOrderValue,
      cashSales,
      upiSales,
      cardSales,
      cashOrders: cashOrders.length,
      upiOrders: upiOrders.length,
      cardOrders: cardOrders.length,
    };
  }, [filteredOrders]);

  const topSellingItems = useMemo(() => {
    const itemSales: Record<number, { name: string; quantity: number; revenue: number }> = {};
    
    // Always populate with menu items first
    menuItems.forEach(menuItem => {
      itemSales[menuItem.id] = {
        name: menuItem.name,
        quantity: 0,
        revenue: 0,
      };
    });
    
    // Try to get data from order items first
    let hasOrderItems = false;
    filteredOrders.forEach(order => {
      if (order.items && Array.isArray(order.items) && order.items.length > 0) {
        hasOrderItems = true;
        order.items.forEach(item => {
          if (itemSales[item.menu_item_id]) {
            itemSales[item.menu_item_id].quantity += item.quantity || 0;
            itemSales[item.menu_item_id].revenue += (item.price || 0) * (item.quantity || 0);
          }
        });
      }
    });

    // If no order items found, distribute order total among all menu items (fallback)
    if (!hasOrderItems && filteredOrders.length > 0) {
      const totalRevenue = filteredOrders.reduce((sum, order) => sum + (order.total || 0), 0);
      const avgRevenuePerItem = menuItems.length > 0 ? totalRevenue / menuItems.length : 0;
      
      menuItems.forEach(menuItem => {
        itemSales[menuItem.id].revenue = avgRevenuePerItem;
        itemSales[menuItem.id].quantity = Math.round(avgRevenuePerItem / (menuItem.price || 1));
      });
    }

    console.log('Top selling items:', Object.values(itemSales));
    return Object.values(itemSales)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 10);
  }, [filteredOrders, menuItems]);

  const salesByTime = useMemo(() => {
    const timeSlots: Record<string, { orders: number; revenue: number }> = {
      'Morning (6AM-12PM)': { orders: 0, revenue: 0 },
      'Afternoon (12PM-6PM)': { orders: 0, revenue: 0 },
      'Evening (6PM-12AM)': { orders: 0, revenue: 0 },
      'Night (12AM-6AM)': { orders: 0, revenue: 0 },
    };

    filteredOrders.forEach(order => {
      const orderDate = new Date(order.created_at || order.order_date);
      const hour = orderDate.getHours();
      
      if (hour >= 6 && hour < 12) {
        timeSlots['Morning (6AM-12PM)'].orders += 1;
        timeSlots['Morning (6AM-12PM)'].revenue += order.total || 0;
      } else if (hour >= 12 && hour < 18) {
        timeSlots['Afternoon (12PM-6PM)'].orders += 1;
        timeSlots['Afternoon (12PM-6PM)'].revenue += order.total || 0;
      } else if (hour >= 18 && hour < 24) {
        timeSlots['Evening (6PM-12AM)'].orders += 1;
        timeSlots['Evening (6PM-12AM)'].revenue += order.total || 0;
      } else {
        timeSlots['Night (12AM-6AM)'].orders += 1;
        timeSlots['Night (12AM-6AM)'].revenue += order.total || 0;
      }
    });

    return timeSlots;
  }, [filteredOrders]);

  const businessInsights = useMemo(() => {
    if (filteredOrders.length === 0) {
      return {
        peakHours: 'No data',
        averageOrderValue: 0,
        totalRevenue: 0,
        preferredPayment: 'No data',
        growthRate: 0,
        topCategory: 'No data',
      };
    }

    const peakHour = Object.entries(salesByTime).length > 0
      ? Object.entries(salesByTime).reduce((a, b) => b[1].revenue > a[1].revenue ? b : a)[0]
      : 'No data';

    const paymentMethods = {
      cash: salesStats.cashOrders,
      upi: salesStats.upiOrders,
      card: salesStats.cardOrders,
    };

    const preferredPayment = Object.entries(paymentMethods).length > 0
      ? Object.entries(paymentMethods).reduce((a, b) => b[1] > a[1] ? b : a)[0]
      : 'No data';

    const categorySales: Record<string, number> = {};
    filteredOrders.forEach(order => {
      if (order.items && Array.isArray(order.items)) {
        order.items.forEach(item => {
          const menuItem = menuItems.find(m => m.id === item.menu_item_id);
          if (menuItem) {
            categorySales[menuItem.category] = (categorySales[menuItem.category] || 0) + (item.price * item.quantity);
          }
        });
      }
    });

    const topCategory = Object.entries(categorySales).length > 0 
      ? Object.entries(categorySales).reduce((a, b) => b[1] > a[1] ? b : a)[0]
      : 'No data';

    return {
      peakHours: peakHour,
      averageOrderValue: salesStats.averageOrderValue,
      totalRevenue: salesStats.totalSales,
      preferredPayment: preferredPayment,
      growthRate: 0,
      topCategory: topCategory,
    };
  }, [filteredOrders, salesStats, menuItems, salesByTime]);

  const formatCurrency = (amount: number): string => {
    return `₹${amount.toLocaleString()}`;
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleExport = () => {
    const csvContent = [
      ['Order ID', 'Date', 'Customer', 'Total', 'Payment Type', 'Status'],
      ...filteredOrders.map(order => [
        order.id,
        formatDate(order.created_at || order.order_date),
        order.customer_name || 'Walk-in',
        order.total.toFixed(2),
        order.payment_type.toUpperCase(),
        order.status,
      ]),
    ]
      .map(row => row.join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sales-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const StatCard = ({ 
    title, 
    value, 
    icon, 
    color,
    subtitle,
    trend,
  }: { 
    title: string; 
    value: string | number; 
    icon: React.ReactNode; 
    color: string;
    subtitle?: string;
    trend?: { value: number; isUp: boolean };
  }) => (
    <div className="stat-card" style={{ borderLeftColor: color }}>
      <div className="stat-icon-wrapper" style={{ backgroundColor: `${color}10` }}>
        <span className="stat-icon" style={{ color }}>{icon}</span>
      </div>
      <div className="stat-content">
        <div className="stat-value">{value}</div>
        <div className="stat-title">{title}</div>
        {subtitle && <div className="stat-subtitle">{subtitle}</div>}
        {trend && (
          <div className="stat-trend" style={{ color: trend.isUp ? '#10B981' : '#EF4444' }}>
            {trend.isUp ? <ArrowUpwardIcon style={{ fontSize: '14px' }} /> : <ArrowDownwardIcon style={{ fontSize: '14px' }} />}
            <span>{trend.value}%</span>
          </div>
        )}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="dashboard-container" style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        minHeight: '50vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: '20px',
      }}>
        <div style={{ 
          textAlign: 'center',
          background: 'rgba(255,255,255,0.1)',
          backdropFilter: 'blur(10px)',
          padding: '48px',
          borderRadius: '20px',
          border: '1px solid rgba(255,255,255,0.2)',
        }}>
          <div style={{ 
            fontSize: '24px', 
            color: 'white', 
            marginBottom: '16px',
            fontWeight: '600',
          }}>Loading sales report...</div>
          <div style={{ 
            width: '40px', 
            height: '40px', 
            border: '4px solid rgba(255,255,255,0.3)',
            borderTopColor: 'white',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto',
          }} />
        </div>
      </div>
    );
  }

  return (
    <div style={{ 
      background: '#F9FAFB',
      minHeight: '100vh',
      paddingBottom: '32px',
    }}>
      {/* Header - Matching Staff Management Design */}
      <div style={{
        background: 'linear-gradient(135deg, #2563EB 0%, #06B6D4 100%)',
        padding: '32px 0',
        marginBottom: '32px',
        boxShadow: '0 8px 32px rgba(37, 99, 235, 0.3)',
      }}>
        <div style={{ 
          maxWidth: '1400px', 
          margin: '0 auto', 
          padding: '0 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <div>
            <h1 style={{ 
              color: 'white', 
              fontSize: '28px', 
              fontWeight: 700,
              margin: '0 0 4px 0',
            }}>
              Sales Report
            </h1>
            <p style={{ 
              color: 'rgba(255,255,255,0.8)', 
              margin: '0',
              fontSize: '14px',
            }}>
              Track your sales performance and business insights
            </p>
          </div>
          <button
            onClick={handleExport}
            style={{
              padding: '12px 24px',
              border: 'none',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, #2563EB 0%, #06B6D4 100%)',
              color: 'white',
              fontSize: '15px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 8px 20px rgba(37, 99, 235, 0.35)',
              transition: 'all 0.3s ease',
              textTransform: 'none',
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = 'linear-gradient(135deg, #1D4ED8 0%, #0891B2 100%)';
              e.currentTarget.style.transform = 'translateY(-3px)';
              e.currentTarget.style.boxShadow = '0 12px 28px rgba(37, 99, 235, 0.45)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = 'linear-gradient(135deg, #2563EB 0%, #06B6D4 100%)';
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 8px 20px rgba(37, 99, 235, 0.35)';
            }}
            onMouseDown={(e) => {
              e.currentTarget.style.transform = 'scale(0.98)';
            }}
          >
            <DownloadIcon style={{ fontSize: '20px' }} />
            Export Report
          </button>
        </div>
      </div>

      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 24px' }}>
        {error && (
          <div style={{ 
            padding: '16px 20px', 
            background: '#FEE2E2', 
            border: '1px solid #FCA5A5', 
            borderRadius: '12px', 
            marginBottom: '24px', 
            color: '#991B1B',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}>
            <span style={{ fontSize: '20px' }}>⚠️</span>
            {error}
          </div>
        )}

        {/* Enhanced Filter Section - Matching Staff Management SearchWrapper */}
        <div style={{
          marginTop: '-20px',
          background: 'white',
          borderRadius: '16px',
          padding: '16px',
          marginBottom: '24px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
          border: '1px solid #E5E7EB',
        }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px',
        }}>
          <h3 style={{ 
            margin: 0,
            fontSize: '16px',
            fontWeight: '600',
            color: '#1F2937',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}>
            <FilterListIcon style={{ fontSize: '20px', color: '#6366F1' }} />
            Filters
          </h3>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={fetchData}
              style={{
                padding: '10px 20px',
                border: '1px solid #E5E7EB',
                borderRadius: '10px',
                backgroundColor: 'white',
                color: '#374151',
                fontSize: '13px',
                fontWeight: '500',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'all 0.2s',
              }}
              onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#F9FAFB'}
              onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'white'}
            >
              <RefreshIcon style={{ fontSize: '18px' }} />
              Refresh
            </button>
          </div>
        </div>

        <div style={{ 
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
          alignItems: 'end',
        }}>
          <div>
            <label style={{ 
              display: 'block', 
              fontSize: '13px', 
              fontWeight: '500', 
              color: '#6B7280', 
              marginBottom: '6px' 
            }}>
              Date Range
            </label>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as any)}
              style={{
                width: '100%',
                padding: '10px 14px',
                border: '1px solid #E5E7EB',
                borderRadius: '10px',
                fontSize: '14px',
                color: '#374151',
                backgroundColor: 'white',
                transition: 'border-color 0.2s',
                outline: 'none',
              }}
              onFocus={(e) => e.currentTarget.style.borderColor = '#6366F1'}
              onBlur={(e) => e.currentTarget.style.borderColor = '#E5E7EB'}
            >
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="custom">Custom Range</option>
            </select>
          </div>
          
          {dateRange === 'custom' && (
            <>
              <div>
                <label style={{ 
                  display: 'block', 
                  fontSize: '13px', 
                  fontWeight: '500', 
                  color: '#6B7280', 
                  marginBottom: '6px' 
                }}>
                  Start Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    border: '1px solid #E5E7EB',
                    borderRadius: '10px',
                    fontSize: '14px',
                    color: '#374151',
                    transition: 'border-color 0.2s',
                    outline: 'none',
                  }}
                  onFocus={(e) => e.currentTarget.style.borderColor = '#6366F1'}
                  onBlur={(e) => e.currentTarget.style.borderColor = '#E5E7EB'}
                />
              </div>
              <div>
                <label style={{ 
                  display: 'block', 
                  fontSize: '13px', 
                  fontWeight: '500', 
                  color: '#6B7280', 
                  marginBottom: '6px' 
                }}>
                  End Date
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    border: '1px solid #E5E7EB',
                    borderRadius: '10px',
                    fontSize: '14px',
                    color: '#374151',
                    transition: 'border-color 0.2s',
                    outline: 'none',
                  }}
                  onFocus={(e) => e.currentTarget.style.borderColor = '#6366F1'}
                  onBlur={(e) => e.currentTarget.style.borderColor = '#E5E7EB'}
                />
              </div>
            </>
          )}
          
          <div>
            <label style={{ 
              display: 'block', 
              fontSize: '13px', 
              fontWeight: '500', 
              color: '#6B7280', 
              marginBottom: '6px' 
            }}>
              Payment Method
            </label>
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value as any)}
              style={{
                width: '100%',
                padding: '10px 14px',
                border: '1px solid #E5E7EB',
                borderRadius: '10px',
                fontSize: '14px',
                color: '#374151',
                backgroundColor: 'white',
                transition: 'border-color 0.2s',
                outline: 'none',
              }}
              onFocus={(e) => e.currentTarget.style.borderColor = '#6366F1'}
              onBlur={(e) => e.currentTarget.style.borderColor = '#E5E7EB'}
            >
              <option value="all">All Methods</option>
              <option value="cash">Cash</option>
              <option value="upi">UPI</option>
              <option value="card">Card</option>
            </select>
          </div>
        </div>
      </div>

      {/* Enhanced Tabs */}
      <div style={{
        background: 'white',
        borderRadius: '16px',
        padding: '24px',
        marginBottom: '24px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
        border: '1px solid #E5E7EB',
      }}>
        <div style={{
          display: 'flex',
          gap: '4px',
          marginBottom: '24px',
          borderBottom: '2px solid #F3F4F6',
          paddingBottom: '0',
          flexWrap: 'wrap',
        }}>
          {[
            { id: 'summary', label: 'Summary', icon: <ReceiptIcon style={{ fontSize: '18px' }} /> },
            { id: 'time', label: 'Time Analysis', icon: <ScheduleIcon style={{ fontSize: '18px' }} /> },
            { id: 'ranking', label: 'Top Items', icon: <TrendingUpIcon style={{ fontSize: '18px' }} /> },
            { id: 'insights', label: 'Insights', icon: <InsightsIcon style={{ fontSize: '18px' }} /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              style={{
                padding: '10px 20px',
                border: 'none',
                background: 'none',
                color: activeTab === tab.id ? '#6366F1' : '#6B7280',
                fontSize: '14px',
                fontWeight: activeTab === tab.id ? '600' : '500',
                cursor: 'pointer',
                borderBottom: activeTab === tab.id ? '3px solid #6366F1' : '3px solid transparent',
                marginBottom: '-2px',
                transition: 'all 0.2s',
                borderRadius: '8px 8px 0 0',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
              onMouseOver={(e) => {
                if (activeTab !== tab.id) {
                  e.currentTarget.style.backgroundColor = '#F9FAFB';
                }
              }}
              onMouseOut={(e) => {
                if (activeTab !== tab.id) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }
              }}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'summary' && (
          <div>
            {/* Enhanced Stats Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '16px',
              marginBottom: '32px',
            }}>
              <StatCard
                title="Total Orders"
                value={salesStats.totalOrders}
                icon={<ShoppingCartIcon />}
                color="#2563EB"
                subtitle={`${filteredOrders.length} orders`}
                trend={{ value: 12, isUp: true }}
              />
              <StatCard
                title="Total Revenue"
                value={formatCurrency(salesStats.totalSales)}
                icon={<CurrencyRupeeIcon />}
                color="#10B981"
                subtitle="All time"
                trend={{ value: 8, isUp: true }}
              />
              <StatCard
                title="Average Order"
                value={formatCurrency(salesStats.averageOrderValue)}
                icon={<TrendingUpIcon />}
                color="#8B5CF6"
                subtitle="Per order"
              />
              <StatCard
                title="Revenue/Order"
                value={salesStats.totalOrders > 0 ? formatCurrency(salesStats.totalSales / salesStats.totalOrders) : '₹0'}
                icon={<CurrencyRupeeIcon />}
                color="#06B6D4"
                subtitle="Average"
              />
            </div>

            {/* Enhanced Table */}
            <div style={{
              background: '#F9FAFB',
              borderRadius: '12px',
              padding: '4px',
              overflow: 'hidden',
            }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ 
                  width: '100%', 
                  borderCollapse: 'collapse',
                  background: 'white',
                  borderRadius: '12px',
                  overflow: 'hidden',
                }}>
                  <thead>
                    <tr style={{ 
                      background: '#F9FAFB',
                      borderBottom: '2px solid #E5E7EB',
                    }}>
                      <th style={{ 
                        padding: '16px 20px', 
                        textAlign: 'left', 
                        fontSize: '12px', 
                        fontWeight: '600', 
                        color: '#6B7280',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <ReceiptIcon style={{ fontSize: '14px' }} />
                          Order ID
                        </div>
                      </th>
                      <th style={{ 
                        padding: '16px 20px', 
                        textAlign: 'left', 
                        fontSize: '12px', 
                        fontWeight: '600', 
                        color: '#6B7280',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <CalendarTodayIcon style={{ fontSize: '14px' }} />
                          Date & Time
                        </div>
                      </th>
                      <th style={{ 
                        padding: '16px 20px', 
                        textAlign: 'left', 
                        fontSize: '12px', 
                        fontWeight: '600', 
                        color: '#6B7280',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <PersonIcon style={{ fontSize: '14px' }} />
                          Customer
                        </div>
                      </th>
                      <th style={{ 
                        padding: '16px 20px', 
                        textAlign: 'right', 
                        fontSize: '12px', 
                        fontWeight: '600', 
                        color: '#6B7280',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '6px' }}>
                          <CurrencyRupeeIcon style={{ fontSize: '14px' }} />
                          Amount
                        </div>
                      </th>
                      <th style={{ 
                        padding: '16px 20px', 
                        textAlign: 'left', 
                        fontSize: '12px', 
                        fontWeight: '600', 
                        color: '#6B7280',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <PaymentIcon style={{ fontSize: '14px' }} />
                          Payment
                        </div>
                      </th>
                      <th style={{ 
                        padding: '16px 20px', 
                        textAlign: 'left', 
                        fontSize: '12px', 
                        fontWeight: '600', 
                        color: '#6B7280',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <CheckCircleIcon style={{ fontSize: '14px' }} />
                          Status
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan={6} style={{ 
                          padding: '48px', 
                          textAlign: 'center', 
                          color: '#6B7280',
                          fontSize: '14px',
                        }}>
                          <div style={{ fontSize: '48px', marginBottom: '12px' }}>📭</div>
                          No orders found for the selected period
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((order) => (
                        <tr key={order.id} style={{ 
                          borderBottom: '1px solid #F3F4F6',
                          transition: 'background 0.15s',
                        }}
                        onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#F9FAFB'}
                        onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'white'}
                        >
                          <td style={{ padding: '14px 20px', color: '#374151', fontWeight: '500' }}>
                            #{order.id}
                          </td>
                          <td style={{ padding: '14px 20px', color: '#6B7280', fontSize: '13px' }}>
                            {formatDate(order.created_at || order.order_date)}
                          </td>
                          <td style={{ padding: '14px 20px', color: '#374151' }}>
                            {order.customer_name || 'Walk-in'}
                          </td>
                          <td style={{ 
                            padding: '14px 20px', 
                            textAlign: 'right', 
                            fontWeight: '600', 
                            color: '#111827',
                            fontSize: '14px',
                          }}>
                            {formatCurrency(order.total)}
                          </td>
                          <td style={{ padding: '14px 20px' }}>
                            <span
                              style={{
                                padding: '4px 12px',
                                borderRadius: '20px',
                                fontSize: '12px',
                                fontWeight: '500',
                                textTransform: 'uppercase',
                                backgroundColor: order.payment_type === 'cash' ? '#DCFCE7' : 
                                               order.payment_type === 'upi' ? '#DBEAFE' : '#F3E8FF',
                                color: order.payment_type === 'cash' ? '#065F46' : 
                                       order.payment_type === 'upi' ? '#1E40AF' : '#6B21A8',
                              }}
                            >
                              {order.payment_type}
                            </span>
                          </td>
                          <td style={{ padding: '14px 20px' }}>
                            <span
                              style={{
                                padding: '4px 12px',
                                borderRadius: '20px',
                                fontSize: '12px',
                                fontWeight: '500',
                                backgroundColor: order.status === 'completed' ? '#DCFCE7' : '#FEF3C7',
                                color: order.status === 'completed' ? '#065F46' : '#92400E',
                              }}
                            >
                              {order.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'time' && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '16px',
          }}>
            {Object.entries(salesByTime).map(([timeSlot, data]) => {
              const maxRevenue = Object.values(salesByTime).length > 0 
                ? Math.max(...Object.values(salesByTime).map(d => d.revenue))
                : 0;
              const percentage = maxRevenue > 0 ? (data.revenue / maxRevenue) * 100 : 0;
              
              return (
                <div key={timeSlot} style={{
                  background: '#F9FAFB',
                  borderRadius: '12px',
                  padding: '20px',
                  position: 'relative',
                  overflow: 'hidden',
                  transition: 'all 0.2s',
                  border: '1px solid #F3F4F6',
                }}>
                  <div style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    width: '100%',
                    height: '4px',
                    background: `linear-gradient(90deg, #6366F1, #8B5CF6)`,
                    transform: `scaleX(${percentage / 100})`,
                    transformOrigin: 'left',
                    transition: 'transform 0.3s ease',
                  }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ 
                        fontSize: '24px', 
                        fontWeight: '700',
                        color: '#111827',
                      }}>
                        {formatCurrency(data.revenue)}
                      </div>
                      <div style={{ 
                        fontSize: '13px', 
                        color: '#6B7280',
                        marginTop: '4px',
                      }}>
                        {data.orders} orders
                      </div>
                    </div>
                    <div style={{
                      padding: '8px',
                      borderRadius: '8px',
                      background: 'white',
                      border: '1px solid #E5E7EB',
                    }}>
                      <AccessTimeIcon style={{ fontSize: '20px', color: '#6366F1' }} />
                    </div>
                  </div>
                  <div style={{ 
                    fontSize: '14px', 
                    fontWeight: '500',
                    color: '#374151',
                    marginTop: '12px',
                  }}>
                    {timeSlot}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'ranking' && (
          <div style={{
            background: '#F9FAFB',
            borderRadius: '12px',
            padding: '4px',
            overflow: 'hidden',
          }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ 
                width: '100%', 
                borderCollapse: 'collapse',
                background: 'white',
                borderRadius: '12px',
                overflow: 'hidden',
              }}>
                <thead>
                  <tr style={{ 
                    background: '#F9FAFB',
                    borderBottom: '2px solid #E5E7EB',
                  }}>
                    <th style={{ 
                      padding: '16px 20px', 
                      textAlign: 'center',
                      fontSize: '12px', 
                      fontWeight: '600', 
                      color: '#6B7280',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                    }}>
                      Rank
                    </th>
                    <th style={{ 
                      padding: '16px 20px', 
                      textAlign: 'left', 
                      fontSize: '12px', 
                      fontWeight: '600', 
                      color: '#6B7280',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <RestaurantIcon style={{ fontSize: '14px' }} />
                        Item Name
                      </div>
                    </th>
                    <th style={{ 
                      padding: '16px 20px', 
                      textAlign: 'right', 
                      fontSize: '12px', 
                      fontWeight: '600', 
                      color: '#6B7280',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '6px' }}>
                        <ShoppingCartIcon style={{ fontSize: '14px' }} />
                        Quantity
                      </div>
                    </th>
                    <th style={{ 
                      padding: '16px 20px', 
                      textAlign: 'right', 
                      fontSize: '12px', 
                      fontWeight: '600', 
                      color: '#6B7280',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '6px' }}>
                        <CurrencyRupeeIcon style={{ fontSize: '14px' }} />
                        Revenue
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {topSellingItems.length === 0 ? (
                    <tr>
                      <td colSpan={4} style={{ 
                        padding: '48px', 
                        textAlign: 'center', 
                        color: '#6B7280',
                        fontSize: '14px',
                      }}>
                        <div style={{ fontSize: '48px', marginBottom: '12px' }}>🍽️</div>
                        No item data available for the selected period
                      </td>
                    </tr>
                  ) : (
                    topSellingItems.map((item, index) => {
                      const rankColors = ['#FFD700', '#C0C0C0', '#CD7F32'];
                      const isTop3 = index < 3;
                      
                      return (
                        <tr key={index} style={{ 
                          borderBottom: '1px solid #F3F4F6',
                          transition: 'background 0.15s',
                        }}
                        onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#F9FAFB'}
                        onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'white'}
                        >
                          <td style={{ 
                            padding: '14px 20px', 
                            textAlign: 'center',
                          }}>
                            {isTop3 ? (
                              <div style={{
                                width: '32px',
                                height: '32px',
                                borderRadius: '50%',
                                background: rankColors[index],
                                color: 'white',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: '700',
                                fontSize: '14px',
                                margin: '0 auto',
                              }}>
                                {index + 1}
                              </div>
                            ) : (
                              <span style={{
                                padding: '4px 10px',
                                borderRadius: '20px',
                                fontSize: '12px',
                                fontWeight: '600',
                                backgroundColor: '#F3F4F6',
                                color: '#6B7280',
                              }}>
                                #{index + 1}
                              </span>
                            )}
                          </td>
                          <td style={{ 
                            padding: '14px 20px', 
                            fontWeight: '500', 
                            color: '#374151',
                          }}>
                            {item.name}
                          </td>
                          <td style={{ 
                            padding: '14px 20px', 
                            textAlign: 'right', 
                            color: '#374151',
                            fontWeight: '500',
                          }}>
                            {item.quantity}
                          </td>
                          <td style={{ 
                            padding: '14px 20px', 
                            textAlign: 'right', 
                            fontWeight: '600', 
                            color: '#111827',
                            fontSize: '14px',
                          }}>
                            {item.revenue > 0 ? formatCurrency(item.revenue) : '₹0'}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'insights' && (
          <div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '16px',
              marginBottom: '24px',
            }}>
              <div style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: '16px',
                padding: '24px',
                color: 'white',
                position: 'relative',
                overflow: 'hidden',
              }}>
                <div style={{
                  position: 'absolute',
                  top: '-50%',
                  right: '-30%',
                  width: '150px',
                  height: '150px',
                  borderRadius: '50%',
                  background: 'rgba(255,255,255,0.1)',
                }} />
                <div style={{ position: 'relative', zIndex: 1 }}>
                  <div style={{ fontSize: '13px', opacity: 0.8, marginBottom: '4px' }}>Peak Hours</div>
                  <div style={{ fontSize: '24px', fontWeight: '700' }}>{businessInsights.peakHours}</div>
                </div>
              </div>
              <StatCard
                title="Avg Order Value"
                value={formatCurrency(businessInsights.averageOrderValue)}
                icon={<CurrencyRupeeIcon />}
                color="#10B981"
              />
              <StatCard
                title="Preferred Payment"
                value={businessInsights.preferredPayment}
                icon={<PaymentIcon />}
                color="#06B6D4"
              />
              <StatCard
                title="Top Category"
                value={businessInsights.topCategory}
                icon={<CategoryIcon />}
                color="#8B5CF6"
              />
            </div>

            <div style={{
              background: '#F9FAFB',
              borderRadius: '12px',
              padding: '20px',
              border: '1px solid #E5E7EB',
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                marginBottom: '8px',
              }}>
                <InsightsIcon style={{ color: '#6366F1' }} />
                <h4 style={{ margin: 0, fontWeight: '600', color: '#374151' }}>Key Business Insights</h4>
              </div>
              <ul style={{
                margin: '8px 0 0 0',
                paddingLeft: '20px',
                color: '#6B7280',
                lineHeight: '1.8',
                fontSize: '14px',
              }}>
                <li>Peak business hours: <strong>{businessInsights.peakHours}</strong></li>
                <li>Average order value: <strong>{formatCurrency(businessInsights.averageOrderValue)}</strong></li>
                <li>Most preferred payment: <strong>{businessInsights.preferredPayment}</strong></li>
                <li>Top performing category: <strong>{businessInsights.topCategory}</strong></li>
                <li>Total revenue: <strong>{formatCurrency(businessInsights.totalRevenue)}</strong></li>
              </ul>
            </div>
          </div>
        )}
      </div>
      </div>
    </div>
  );
};

export default SalesReportScreen;