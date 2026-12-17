import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, User, Play, Menu, X, LogOut, ChevronDown, Users, Sparkles, Lock, ArrowRight, Headphones } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';
import './CommunityFloatingButton.css';

export default function Navbar() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [scrolled, setScrolled] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [allVideosOpen, setAllVideosOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileAllVideosOpen, setMobileAllVideosOpen] = useState(false);
  const [showCommunityModal, setShowCommunityModal] = useState(false);

  const hasActiveSubscription = () => {
    if (!currentUser || !currentUser.activePlans || !Array.isArray(currentUser.activePlans)) return false;
    const now = new Date();
    return currentUser.activePlans.some(plan => !plan.expiryDate || new Date(plan.expiryDate) > now);
  };

  const handleCommunityClick = () => {
    const communityUrl = import.meta.env.VITE_COMMUNITY_URL || 'https://community.interplanetary.tv';
    window.open(communityUrl, '_blank', 'noopener,noreferrer');
  };

  // Listen to window scroll to change header opacity
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setMobileAllVideosOpen(false);
  }, [location.pathname]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [mobileMenuOpen]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.profile-container') && !e.target.closest('.all-videos-dropdown-container')) {
        setDropdownOpen(false);
        setAllVideosOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogoutRequest = () => {
    setShowLogoutConfirm(true);
    setDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  const handleLogoutConfirmed = () => {
    logout();
    localStorage.removeItem('watchlist');
    localStorage.removeItem('continueWatching');
    window.dispatchEvent(new Event('watchlistUpdated'));
    window.dispatchEvent(new Event('continueWatchingUpdated'));
    setShowLogoutConfirm(false);
    navigate('/');
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
    setMobileAllVideosOpen(false);
  };

  // Do not render navigation header on the player screen
  if (location.pathname.startsWith('/play/')) {
    return null;
  }

  return (
    <>
      <header className={`navbar-glass ${scrolled ? 'scrolled' : ''}`}>
        <div className="navbar-container">
          <div className="navbar-brand-wrapper">
            <Link to="/" className="navbar-brand">
              <img src="/ITV-Logo-copy.gif" alt="Interplanetary TV" className="navbar-logo" />
            </Link>

            {!(currentUser && currentUser.activePlans && currentUser.activePlans.some(ap => new Date(ap.expiryDate) > new Date())) && (
              <button className="btn-subscribe" onClick={() => navigate('/plans')}>
                Subscribe
              </button>
            )}
          </div>

          <nav className="navbar-links">
            <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>Home</Link>
            <Link to="/news" className={`nav-link ${location.pathname.startsWith('/news') ? 'active' : ''}`}>News</Link>

            <div
              className="all-videos-dropdown-container"
              onMouseEnter={() => setAllVideosOpen(true)}
              onMouseLeave={() => setAllVideosOpen(false)}
            >
              <button className={`nav-link dropdown-toggle-btn ${location.pathname.startsWith('/all-videos/') ? 'active' : ''}`}>
                All Videos <ChevronDown size={14} className={`dropdown-chevron ${allVideosOpen ? 'open' : ''}`} />
              </button>

              {allVideosOpen && (
                <div className="all-videos-dropdown glass-panel animate-slide-down">
                  <Link to="/all-videos/tvshows" className="dropdown-item" onClick={() => setAllVideosOpen(false)}>TV Shows</Link>
                  <Link to="/all-videos/movies" className="dropdown-item" onClick={() => setAllVideosOpen(false)}>Movies</Link>
                  <Link to="/all-videos/videos" className="dropdown-item" onClick={() => setAllVideosOpen(false)}>Videos</Link>
                  <Link to="/all-videos/news-videos" className="dropdown-item" onClick={() => setAllVideosOpen(false)}>News Videos</Link>
                  <Link to="/all-videos/documentary-films" className="dropdown-item" onClick={() => setAllVideosOpen(false)}>Documentary Films</Link>
                  <Link to="/all-videos/documentary-series" className="dropdown-item" onClick={() => setAllVideosOpen(false)}>Documentary Series</Link>
                  <Link to="/all-videos/science-fiction" className="dropdown-item" onClick={() => setAllVideosOpen(false)}>Science-Fiction</Link>
                </div>
              )}
            </div>

            <Link to="/plans" className={`nav-link ${location.pathname === '/plans' ? 'active' : ''}`}>Plans & Advertise</Link>
            <Link to="/advisors" className={`nav-link ${location.pathname === '/advisors' ? 'active' : ''}`}>Advisors</Link>
          </nav>

          <div className="navbar-spacer" style={{ flex: 1 }}></div>

          <div className="navbar-actions">
            <button className="action-btn" onClick={() => navigate('/search')} title="Search">
              <Search size={20} />
            </button>

            {currentUser ? (
              <div className="profile-container desktop-profile">
                <button
                  className="login-link"
                  onClick={() => setDropdownOpen((prev) => !prev)}
                >
                  <User size={15} />
                  <span>Profile</span>
                  <ChevronDown size={14} className={`dropdown-chevron ${dropdownOpen ? 'open' : ''}`} />
                </button>

                {dropdownOpen && (
                  <div className="profile-dropdown animate-slide-down">
                    <div className="dropdown-header">
                      <span className="dropdown-welcome">Signed in as</span>
                      <span className="dropdown-username">{currentUser.username || 'User'}</span>
                      <span className="dropdown-email">{currentUser.email}</span>
                    </div>
                    <div className="dropdown-divider"></div>
                    <Link
                      to="/profile"
                      className="dropdown-item"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <User size={15} />
                      My Profile
                    </Link>
                    <div className="dropdown-divider"></div>
                    <button className="dropdown-item logout-btn" onClick={handleLogoutRequest}>
                      <LogOut size={15} />
                      Log Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="login-link desktop-profile">
                <User size={15} />
                <span>Login</span>
              </Link>
            )}

            <button 
              className="nav-header-support-btn" 
              onClick={() => window.dispatchEvent(new CustomEvent('open-support-chat'))} 
              title="Live Support Chat"
            >
              <Headphones size={15} />
              <span>Support</span>
            </button>

            <button className="nav-community-btn" onClick={handleCommunityClick} title="Explore ITV Space Community">
              <Users size={15} />
              <span>Space Community</span>
            </button>

            <button className="menu-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Toggle mobile menu">
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-nav-backdrop" onClick={closeMobileMenu}>
          <nav className="mobile-nav-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-nav-links">
              <Link to="/" className={`mobile-nav-link ${location.pathname === '/' ? 'active' : ''}`} onClick={closeMobileMenu}>Home</Link>
              <Link to="/news" className={`mobile-nav-link ${location.pathname.startsWith('/news') ? 'active' : ''}`} onClick={closeMobileMenu}>News</Link>

              <button className={`mobile-nav-link mobile-nav-expandable ${location.pathname.startsWith('/all-videos/') ? 'active' : ''}`} onClick={() => setMobileAllVideosOpen(!mobileAllVideosOpen)}>
                All Videos <ChevronDown size={16} className={`dropdown-chevron ${mobileAllVideosOpen ? 'open' : ''}`} />
              </button>

              {mobileAllVideosOpen && (
                <div className="mobile-subnav">
                  <Link to="/all-videos/tvshows" className="mobile-subnav-link" onClick={closeMobileMenu}>TV Shows</Link>
                  <Link to="/all-videos/movies" className="mobile-subnav-link" onClick={closeMobileMenu}>Movies</Link>
                  <Link to="/all-videos/videos" className="mobile-subnav-link" onClick={closeMobileMenu}>Videos</Link>
                  <Link to="/all-videos/news-videos" className="mobile-subnav-link" onClick={closeMobileMenu}>News Videos</Link>
                  <Link to="/all-videos/documentary-films" className="mobile-subnav-link" onClick={closeMobileMenu}>Documentary Films</Link>
                  <Link to="/all-videos/documentary-series" className="mobile-subnav-link" onClick={closeMobileMenu}>Documentary Series</Link>
                  <Link to="/all-videos/science-fiction" className="mobile-subnav-link" onClick={closeMobileMenu}>Science-Fiction</Link>
                </div>
              )}

              <Link to="/plans" className={`mobile-nav-link ${location.pathname === '/plans' ? 'active' : ''}`} onClick={closeMobileMenu}>Plans & Advertise</Link>
              <Link to="/advisors" className={`mobile-nav-link ${location.pathname === '/advisors' ? 'active' : ''}`} onClick={closeMobileMenu}>Advisors</Link>
              <Link to="/search" className={`mobile-nav-link ${location.pathname === '/search' ? 'active' : ''}`} onClick={closeMobileMenu}>Search</Link>

              <button 
                className="mobile-nav-link" 
                onClick={() => { closeMobileMenu(); window.dispatchEvent(new CustomEvent('open-support-chat')); }}
                style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#00c6ff', background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left', font: 'inherit', padding: '12px 16px' }}
              >
                <Headphones size={18} />
                <span>Live Support</span>
              </button>

              <button className="mobile-nav-community-btn" onClick={() => { closeMobileMenu(); handleCommunityClick(); }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Users size={18} />
                  <span>Space Community</span>
                </div>
              </button>
            </div>

            <div className="mobile-nav-divider"></div>

            <div className="mobile-nav-auth">
              {currentUser ? (
                <>
                  <div className="mobile-nav-user-info">
                    <div className="mobile-nav-avatar">
                      {(currentUser.username || 'U').charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <span className="mobile-nav-username">{currentUser.username || 'User'}</span>
                      <span className="mobile-nav-email">{currentUser.email}</span>
                    </div>
                  </div>
                  <Link to="/profile" className="mobile-nav-link" onClick={closeMobileMenu}>
                    <User size={18} /> My Profile
                  </Link>
                  <button className="mobile-nav-link mobile-nav-logout" onClick={handleLogoutRequest}>
                    <LogOut size={18} /> Log Out
                  </button>
                </>
              ) : (
                <Link to="/login" className="mobile-nav-login-btn" onClick={closeMobileMenu}>
                  <User size={18} /> Login / Sign Up
                </Link>
              )}
            </div>
          </nav>
        </div>
      )}

      {/* Subscription Required Modal */}
      {showCommunityModal && (
        <div className="community-modal-overlay" onClick={() => setShowCommunityModal(false)}>
          <div className="community-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="community-modal-badge">
              <Lock size={32} />
            </div>
            <h3 className="community-modal-title">Subscription Required</h3>
            <p className="community-modal-desc">
              Exclusive access to the <strong>ITV Space Community</strong> platform is reserved for active Interplanetary subscribers. Connect with top space enthusiasts, professionals, and entrepreneurs.
            </p>

            <div className="community-modal-actions">
              <button className="btn-modal-plans" onClick={() => { setShowCommunityModal(false); navigate('/plans'); }}>
                View Subscription Plans <ArrowRight size={16} style={{ display: 'inline', marginLeft: 4 }} />
              </button>
              <button className="btn-modal-cancel" onClick={() => setShowCommunityModal(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Logout Confirmation Dialog */}
      {showLogoutConfirm && (
        <div className="logout-confirm-backdrop" onClick={() => setShowLogoutConfirm(false)}>
          <div className="logout-confirm-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="logout-confirm-icon">
              <LogOut size={28} color="#ff453a" />
            </div>
            <h3 className="logout-confirm-title">Log Out?</h3>
            <p className="logout-confirm-msg">
              Are you sure you want to log out of your account?
            </p>
            <div className="logout-confirm-actions">
              <button
                className="logout-cancel-btn"
                onClick={() => setShowLogoutConfirm(false)}
              >
                Cancel
              </button>
              <button className="logout-confirm-btn" onClick={handleLogoutConfirmed}>
                <LogOut size={16} />
                Yes, Log Out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
