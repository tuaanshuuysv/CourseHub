import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FaHeart, FaSearch, FaShoppingBag, FaSignOutAlt } from 'react-icons/fa';
import CourseHubBrand from '@/components/CourseHubBrand';
import { useCourseHub } from '@/context/CourseHubContext';

// Khung giao dien cong khai phong cach Udemy gom smart promo bar, thanh tim kiem va chan trang toi
export default function PublicLayout({ children }) {
  const { cartIds, wishlistIds, currentUser, platformStats, signOut } = useCourseHub();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  // Xu ly tim kiem khoa hoc tu thanh search tren header
  const handleSearch = (e) => {
    e.preventDefault();
    navigate(query.trim() ? `/courses?q=${encodeURIComponent(query.trim())}` : '/courses');
  };

  // Xac dinh duong dan va nhan cua khong gian lam viec tuong ung voi vai tro dang dang nhap
  const workspaceLink = !currentUser
    ? null
    : currentUser.role === 'admin'
      ? { to: '/admin/dashboard', label: 'Admin Console' }
      : currentUser.role === 'instructor'
        ? { to: '/instructor/dashboard', label: 'Instructor' }
        : { to: '/student/dashboard', label: 'My Learning' };

  const profileTarget = !currentUser
    ? '/auth/sign-up'
    : currentUser.role === 'admin'
      ? '/admin/settings'
      : currentUser.role === 'instructor'
        ? '/instructor/profile'
        : '/student/profile';

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const activePromo = platformStats?.activePromo || null;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#ffffff' }}>
      {activePromo && (
        <div className="ch-promo-bar">
          <strong>{activePromo.description || 'Limited-Time Offer'}</strong> | Use code{' '}
          <strong>{activePromo.code}</strong> for <strong>{activePromo.discountPercent}% off</strong> at checkout.
          <Link to="/courses">Explore courses</Link>
        </div>
      )}

      <header className="ch-pub-header">
        <div className="ch-pub-header__inner">
          <CourseHubBrand to="/" />

          <nav className="ch-pub-nav">
            <NavLink to="/" end>
              Home
            </NavLink>
            <NavLink to="/courses">Categories</NavLink>
            {workspaceLink && <NavLink to={workspaceLink.to}>{workspaceLink.label}</NavLink>}
          </nav>

          <form className="ch-pub-search" onSubmit={handleSearch}>
            <FaSearch size={14} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for anything (React, Python, Figma, AWS...)"
            />
          </form>

          <div className="ch-pub-actions">
            {currentUser && currentUser.role !== 'admin' && (
              <>
                <Link to="/student/wishlist" className="ch-icon-btn" title="Wishlist">
                  <FaHeart size={16} />
                  {wishlistIds.length > 0 && <span className="ch-icon-btn__count">{wishlistIds.length}</span>}
                </Link>
                <Link to="/student/cart" className="ch-icon-btn" title="Shopping Cart">
                  <FaShoppingBag size={16} />
                  {cartIds.length > 0 && <span className="ch-icon-btn__count">{cartIds.length}</span>}
                </Link>
              </>
            )}

            {currentUser ? (
              <>
                <Link to={profileTarget} className="ch-btn ch-btn--sm ch-btn--dark">
                  {currentUser.name}
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="ch-btn ch-btn--sm ch-btn--outline"
                  title="Sign Out"
                >
                  <FaSignOutAlt /> Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/auth/sign-in" className="ch-btn ch-btn--sm ch-btn--outline">
                  Log in
                </Link>
                <Link to="/auth/sign-up" className="ch-btn ch-btn--sm ch-btn--dark">
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main style={{ flex: 1 }}>{children}</main>

      <footer className="ch-footer">
        <div className="ch-container">
          <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr 1fr', gap: 32 }}>
            <div>
              <CourseHubBrand to="/" dark />
              <p style={{ color: '#c4c9cf', fontSize: '0.88rem', marginTop: 12, maxWidth: 320, lineHeight: 1.6 }}>
                CourseHub Online Learning Platform - Built with MongoDB, Express.js, React, and Node.js.
              </p>
              <p style={{ fontSize: '0.82rem', color: '#d8b4fe', fontWeight: 600 }}>
                Nguyen Tuan Huy (22110334) | HCMUTE
              </p>
            </div>
            <div>
              <h4 style={{ fontSize: '0.94rem', marginBottom: 12 }}>Explore</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.86rem' }}>
                <Link to="/">Home Page</Link>
                <Link to="/courses">All Courses</Link>
                <Link to="/auth/sign-in">Log In</Link>
                <Link to="/auth/sign-up">Sign Up</Link>
              </div>
            </div>
            <div>
              <h4 style={{ fontSize: '0.94rem', marginBottom: 12 }}>Workspaces</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.86rem' }}>
                <Link to="/student/dashboard">Student Learning</Link>
                <Link to="/student/my-courses">My Courses</Link>
                <Link to="/instructor/dashboard">Teach on CourseHub</Link>
                <Link to="/admin/dashboard">Admin Console</Link>
              </div>
            </div>
            <div>
              <h4 style={{ fontSize: '0.94rem', marginBottom: 12 }}>Contact</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.86rem', color: '#c4c9cf' }}>
                <span>hello@coursehub.io</span>
                <span>Ho Chi Minh City, Vietnam</span>
                <span>&copy; {new Date().getFullYear()} CourseHub, Inc.</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
