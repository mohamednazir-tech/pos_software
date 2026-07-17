import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { setAuthToken, setRefreshToken, getUserFromToken, getValidToken } from '../services/authService';
import '../styles/LoginScreen.css';
import logo from "../assets/logo-removebg-preview.png";

const LoginScreen = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [focusedInput, setFocusedInput] = useState<string | null>(null);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [isRateLimited, setIsRateLimited] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = async () => {
      const token = await getValidToken();
      if (token) {
        const user = getUserFromToken(token);
        if (user && (user.role === 'admin' || user.role === 'staff')) {
          navigate('/dashboard', { replace: true });
        }
      }
    };
    checkAuth();
  }, [navigate]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    setCapsLockOn(e.getModifierState('CapsLock'));
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username || !password) {
      setError('Please enter both username and password');
      return;
    }

    setLoading(true);

    try {
      const response = await authAPI.login({ username, password });
      
      if (response.token) {
        await setAuthToken(response.token);
      }
      if (response.refreshToken) {
        await setRefreshToken(response.refreshToken);
      }
      if (response.user) {
        localStorage.setItem('user', JSON.stringify(response.user));
      }
      
      const user = response.user || getUserFromToken(response.token);
      if (user?.role === 'admin' || user?.role === 'staff') {
        // Dispatch custom event to notify App component of auth change
        window.dispatchEvent(new Event('auth-change'));
        navigate('/dashboard', { replace: true });
      }
    } catch (err: any) {
      // Reset rate limit state on new attempt
      setIsRateLimited(false);
      
      const errorMessage = err.response?.data?.error || err.message || 'Login failed';
      const statusCode = err.response?.status;
      
      // Check for rate limiting (HTTP 429)
      if (statusCode === 429 || errorMessage.includes('Too many login attempts')) {
        setIsRateLimited(true);
        setError('Too many failed login attempts. Please wait 15 minutes before trying again.');
      } else {
        setError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      {/* Left Side - Hero Section */}
      <div className="hero-section">
        <div className="hero-overlay">
          <div className="hero-content">
            <div className="hero-logo">
  <img 
    src={logo} 
    alt="The Kodai Heaven Logo" 
    className="hero-logo-icon" 
    style={{ width: '40%', height: '40%', objectFit: 'contain' }}
  />
  <h1 className="hero-title">THE KODAI HEAVEN</h1>
  <p className="hero-tagline">Luxury Resort Management</p>
</div>
            
            <div className="hero-features">
              <div className="feature-item">
                <svg className="feature-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
                <span>Manage Rooms</span>
              </div>
              <div className="feature-item">
                <svg className="feature-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
                <span>Staff Management</span>
              </div>
              <div className="feature-item">
                <svg className="feature-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <span>Bookings</span>
              </div>
              <div className="feature-item">
                <svg className="feature-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="20" x2="18" y2="10" />
                  <line x1="12" y1="20" x2="12" y2="4" />
                  <line x1="6" y1="20" x2="6" y2="14" />
                </svg>
                <span>Reports</span>
              </div>
            </div>

            <div className="stats-card">
              <div className="stat-item">
                <div className="stat-value">250+</div>
                <div className="stat-label">Rooms</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">98%</div>
                <div className="stat-label">Occupancy</div>
              </div>
            </div>
          </div>

          {/* Animated Background Blobs */}
          <div className="hero-blob blob-1"></div>
          <div className="hero-blob blob-2"></div>
          <div className="hero-blob blob-3"></div>
        </div>
      </div>

      {/* Right Side - Login Card */}
      <div className="login-section">
        <div className="login-wrapper">
         <div className="login-card">
  {/* Logo */}
  <div className="card-logo">
    <img 
      src={logo} 
      alt="The Kodai Heaven Logo" 
      className="card-logo-icon"
      style={{ width: '40%', height: '40%', objectFit: 'contain' }}
    />
    <h2 className="card-title">Welcome Back</h2>
    <p className="card-subtitle">Sign in to your admin account</p>
  </div>

            {/* Form */}
            <form onSubmit={handleLogin} className="login-form">
              <div className="input-group">
                <label className={`input-label ${username ? 'floating' : ''}`}>Username</label>
                <div className={`input-field ${focusedInput === 'username' ? 'focused' : ''}`}>
                  <div className="input-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    placeholder="Enter your username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    onFocus={() => setFocusedInput('username')}
                    onBlur={() => setFocusedInput(null)}
                    onKeyDown={handleKeyDown}
                  />
                  {username.length > 0 && (
                    <div className="input-success">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </div>
                  )}
                </div>
              </div>

              <div className="input-group">
                <label className={`input-label ${password ? 'floating' : ''}`}>Password</label>
                <div className={`input-field ${focusedInput === 'password' ? 'focused' : ''}`}>
                  <div className="input-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onFocus={() => setFocusedInput('password')}
                    onBlur={() => setFocusedInput(null)}
                    onKeyDown={handleKeyDown}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    )}
                  </button>
                </div>
                {capsLockOn && (
                  <div className="caps-lock-warning">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    </svg>
                    <span>Caps Lock is on</span>
                  </div>
                )}
              </div>

              <div className="form-options">
                <label className="remember-me">
                  <input type="checkbox" />
                  <span>Remember me</span>
                </label>
                <button type="button" className="forgot-link" onClick={() => navigate('/forgot-password')}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{width: '16px', height: '16px', marginRight: '4px'}}>
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                  Forgot password?
                </button>
              </div>

              {error && (
                <div className={`error-alert ${isRateLimited ? 'rate-limited' : ''}`}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  <span>{error}</span>
                </div>
              )}

              <button type="submit" className={`submit-btn ${loading ? 'loading' : ''}`} disabled={loading}>
                {loading ? (
                  <div className="spinner"></div>
                ) : (
                  <>
                    <span>Sign In</span>
                    <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </>
                )}
              </button>
            </form>

            {/* Footer */}
            <div className="login-footer">
              <div className="footer-security">
                <svg className="security-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                <div className="security-text">
                  <span className="security-title">Secure Login</span>
                  <span className="security-subtitle">Protected with encrypted connections and account protection</span>
                </div>
              </div>
              <div className="footer-divider"></div>
              <p>© 2026 The Kodai Heaven. All rights reserved.</p>
              <p className="footer-version">Version 2.0</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;