import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import AdminDashboardScreen from './pages/AdminDashboardScreen'
import MenuManagementScreen from './pages/MenuManagementScreen'
import Menu3DManagementScreen from './pages/Menu3DManagementScreen'
import OrderScreen from './pages/OrderScreen'
import StaffManagementScreen from './pages/StaffManagementScreen'
import RoomManagementScreen from './pages/RoomManagementScreen'
import SettingScreen from './pages/SettingScreen'
import SalesReportScreen from './pages/SalesReportScreen'
import LoginScreen from './auth/LoginScreen'
import ForgotPasswordScreen from './auth/ForgotPasswordScreen'
import Navigation from './components/Navigation'
import './App.css'

function App() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('token')
      const newAuthState = !!token
      setIsAuthenticated(newAuthState)
      console.log('Auth state checked:', newAuthState)
    }

    // Check on mount
    checkAuth()

    // Listen for custom auth change events (dispatched by LoginScreen/Logout)
    const handleAuthChange = () => {
      console.log('Auth change event received')
      // Small delay to ensure localStorage is updated
      setTimeout(checkAuth, 0)
    }

    window.addEventListener('auth-change', handleAuthChange)
    
    // Also listen for storage changes (for logout in other tabs)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'token' || e.key === null) {
        console.log('Storage change event received')
        checkAuth()
      }
    }

    window.addEventListener('storage', handleStorageChange)

    return () => {
      window.removeEventListener('auth-change', handleAuthChange)
      window.removeEventListener('storage', handleStorageChange)
    }
  }, [])

  const handleSidebarToggle = (collapsed: boolean) => {
    setIsSidebarCollapsed(collapsed)
  }

  const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
    if (!isAuthenticated) {
      return <Navigate to="/login" replace />
    }
    return <>{children}</>
  }

  return (
    <Router>
      <div className="App">
        {isAuthenticated && <Navigation onSidebarToggle={handleSidebarToggle} />}
        <Routes>
          <Route path="/login" element={<LoginScreen />} />
          <Route path="/forgot-password" element={<ForgotPasswordScreen />} />
          <Route path="/" element={
            <ProtectedRoute>
              <main className={`main-content ${isSidebarCollapsed ? 'collapsed' : ''}`}>
                <AdminDashboardScreen />
              </main>
            </ProtectedRoute>
          } />
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <main className={`main-content ${isSidebarCollapsed ? 'collapsed' : ''}`}>
                <AdminDashboardScreen />
              </main>
            </ProtectedRoute>
          } />
          <Route path="/menu" element={
            <ProtectedRoute>
              <main className={`main-content ${isSidebarCollapsed ? 'collapsed' : ''}`}>
                <MenuManagementScreen />
              </main>
            </ProtectedRoute>
          } />
          <Route path="/menu-3d" element={
            <ProtectedRoute>
              <main className={`main-content ${isSidebarCollapsed ? 'collapsed' : ''}`}>
                <Menu3DManagementScreen />
              </main>
            </ProtectedRoute>
          } />
          <Route path="/orders" element={
            <ProtectedRoute>
              <main className={`main-content ${isSidebarCollapsed ? 'collapsed' : ''}`}>
                <OrderScreen />
              </main>
            </ProtectedRoute>
          } />
          <Route path="/rooms" element={
            <ProtectedRoute>
              <main className={`main-content ${isSidebarCollapsed ? 'collapsed' : ''}`}>
                <RoomManagementScreen />
              </main>
            </ProtectedRoute>
          } />
          <Route path="/staff" element={
            <ProtectedRoute>
              <main className={`main-content ${isSidebarCollapsed ? 'collapsed' : ''}`}>
                <StaffManagementScreen />
              </main>
            </ProtectedRoute>
          } />
          <Route path="/reports" element={
            <ProtectedRoute>
              <main className={`main-content ${isSidebarCollapsed ? 'collapsed' : ''}`}>
                <SalesReportScreen />
              </main>
            </ProtectedRoute>
          } />
          <Route path="/settings" element={
            <ProtectedRoute>
              <main className={`main-content ${isSidebarCollapsed ? 'collapsed' : ''}`}>
                <SettingScreen />
              </main>
            </ProtectedRoute>
          } />
        </Routes>
      </div>
    </Router>
  )
}

export default App