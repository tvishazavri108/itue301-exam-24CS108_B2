import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  function handleLogout() {
    logout();
    navigate('/');
  }

  function navClass(path) {
    return location.pathname === path ? 'nav-link nav-link-active' : 'nav-link';
  }

  return (
    <nav className="navbar">
      <Link to={token ? '/my-appointments' : '/'} className="navbar-brand">
        <span className="brand-badge">+</span>
        <span>
          Medi<span className="brand-sub">Slot</span>
        </span>
      </Link>

      <div className="navbar-links">
        {!token ? (
          <Link to="/" className={navClass('/')}>
            Login
          </Link>
        ) : (
          <>
            <Link to="/book" className={navClass('/book')}>
              Book Appointment
            </Link>
            <Link to="/my-appointments" className={navClass('/my-appointments')}>
              My Appointments
            </Link>
            {role === 'doctor' && (
              <Link to="/doctor" className={navClass('/doctor')}>
                Doctor Panel
              </Link>
            )}
            <span className="nav-user">
              <span className="role-dot" />
              {user?.name || 'User'} · {role}
            </span>
            <button type="button" className="btn btn-secondary" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
