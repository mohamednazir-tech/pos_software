import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Dashboard as DashboardIcon, Restaurant as RestaurantIcon, Description as DescriptionIcon, People as PeopleIcon, Settings as SettingsIcon, Store as StoreIcon, Assessment as AssessmentIcon, Hotel as HotelIcon, ViewInAr as ViewInArIcon } from '@mui/icons-material';
import './Navigation.css';
import logo from "../assets/logo-removebg-preview.png";

interface NavigationProps {
  onSidebarToggle: (collapsed: boolean) => void;
}

interface User {
  username: string;
  role: string;
}

const Navigation = ({ onSidebarToggle }: NavigationProps) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [user, setUser] = useState<User>({ username: 'Admin', role: 'admin' });
  const location = useLocation();

  useEffect(() => {
    // Load user data from localStorage
    try {
      const userStr = localStorage.getItem('user');
      if (userStr) {
        const userData = JSON.parse(userStr);
        setUser({
          username: userData.username || 'Admin',
          role: userData.role || 'admin',
        });
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  }, []);

  const navItems = [
    { path: '/', label: 'Dashboard', icon: <DashboardIcon /> },
    { path: '/menu', label: 'Menu', icon: <RestaurantIcon /> },
    { path: '/menu-3d', label: '3D Menu', icon: <ViewInArIcon /> },
    { path: '/orders', label: 'Orders', icon: <DescriptionIcon /> },
    { path: '/rooms', label: 'Rooms', icon: <HotelIcon /> },
    { path: '/staff', label: 'Staff', icon: <PeopleIcon /> },
    { path: '/reports', label: 'Reports', icon: <AssessmentIcon /> },
    { path: '/settings', label: 'Settings', icon: <SettingsIcon /> },
  ];

  const handleToggle = () => {
    const newState = !isCollapsed;
    setIsCollapsed(newState);
    onSidebarToggle(newState);
  };

  return (
    <nav className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
       <div className="logo">
  <span className="logo-icon">
    <img 
      src={logo} 
      alt="Kodai Heaven" 
      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
    />
  </span>
  {!isCollapsed && <span className="logo-text">Kodai Heaven</span>}
</div>
        <button 
          className="collapse-button"
          onClick={handleToggle}
          title={isCollapsed ? 'Expand' : 'Collapse'}
        >
          {isCollapsed ? '→' : '←'}
        </button>
      </div>

      <div className="nav-items">
        {navItems.map(item => (
          <Link
            key={item.path}
            to={item.path}
            className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            {!isCollapsed && <span className="nav-label">{item.label}</span>}
          </Link>
        ))}
      </div>

      <div className="sidebar-footer">
        <div className="user-info">
          <div className="user-avatar">
            <span className="avatar-text">{user.username.charAt(0).toUpperCase()}</span>
          </div>
          {!isCollapsed && (
            <div className="user-details">
              <div className="user-name">{user.username}</div>
              <div className="user-role">{user.role.charAt(0).toUpperCase() + user.role.slice(1)}</div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navigation;