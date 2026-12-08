import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <nav className="navbar">
      <Link to={token ? '/my-appointments' : '/'} className="navbar-brand">
        MediSlot Clinic
      </Link>

      <div className="navbar-links">
        {!token ? (
          <Link to="/" className="nav-link">
            Login
          </Link>
        ) : (
          <>
            <Link to="/book" className="nav-link">
              Book Appointment
            </Link>
            <Link to="/my-appointments" className="nav-link">
              My Appointments
            </Link>
            {role === 'doctor' && (
              <Link to="/doctor" className="nav-link">
                Doctor Panel
              </Link>
            )}
            <span className="nav-user">
              {user?.name || 'User'} ({role})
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
