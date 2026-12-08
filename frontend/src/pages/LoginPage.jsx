import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  function fillDemo(demoEmail, demoPassword) {
    setMode('login');
    setError('');
    setEmail(demoEmail);
    setPassword(demoPassword);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      if (mode === 'login') {
        const data = await apiRequest('/auth/login', {
          method: 'POST',
          body: { email, password },
        });
        login(data.user, data.token);
        navigate(data.user?.role === 'doctor' ? '/doctor' : '/my-appointments');
      } else {
        await apiRequest('/auth/register', {
          method: 'POST',
          body: { name, email, phone, password },
        });
        setSuccessMsg('Registration successful! Please sign in with your credentials.');
        setMode('login');
        setPassword('');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-layout">
      <section className="hero-panel">
        <span className="hero-pill">MediSlot Multi-Speciality Clinic</span>
        <h1 className="hero-title">Smart Clinic Scheduling Without Double-Bookings</h1>
        <p className="hero-subtitle">
          Book confirmed in-person or video consultations with real-time slot validation,
          transparent fee calculation, and instant visit tracking.
        </p>

        <div className="hero-features">
          <div className="hero-feature-item">
            <span className="feature-icon">01</span>
            <div>
              <strong>Zero Slot Clashes</strong>
              <div style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>
                Morning slots (09:00–12:30) are verified server-side per doctor &amp; date.
              </div>
            </div>
          </div>

          <div className="hero-feature-item">
            <span className="feature-icon">20%</span>
            <div>
              <strong>Video Consultation Savings</strong>
              <div style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>
                Pay 80% of the specialist consultation fee automatically for video visits.
              </div>
            </div>
          </div>

          <div className="hero-feature-item">
            <span className="feature-icon">✓</span>
            <div>
              <strong>Live Visit Status Tracking</strong>
              <div style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>
                Track booked, checked-in, in-consultation, and completed statuses anytime.
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="card auth-card">
        <div className="tab-group">
          <button
            type="button"
            className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
            onClick={() => {
              setMode('register');
              setError('');
              setSuccessMsg('');
            }}
          >
            Register Patient
          </button>
        </div>

        <h2 className="page-title" style={{ fontSize: '1.35rem', marginBottom: '0.25rem' }}>
          {mode === 'login' ? 'Welcome back' : 'Create patient account'}
        </h2>
        <p className="page-subtitle" style={{ marginBottom: '1.15rem' }}>
          {mode === 'login'
            ? 'Access your bookings or doctor consultation panel.'
            : 'Register in seconds to schedule your clinic visit.'}
        </p>

        {error && <div className="alert alert-error">{error}</div>}
        {successMsg && <div className="alert alert-success">{successMsg}</div>}

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <>
              <div className="form-group">
                <label htmlFor="name" className="form-label">
                  Full Name
                </label>
                <input
                  id="name"
                  type="text"
                  className="form-control"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Aarav Patel"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone" className="form-label">
                  Phone (10 digits)
                </label>
                <input
                  id="phone"
                  type="tel"
                  className="form-control"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876543210"
                  pattern="\d{10}"
                  required
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label htmlFor="email" className="form-label">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password" className="form-label">
              Password
            </label>
            <input
              id="password"
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              minLength={6}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={loading}
          >
            {loading
              ? 'Please wait…'
              : mode === 'login'
                ? 'Sign In'
                : 'Create Account'}
          </button>
        </form>

        {mode === 'login' && (
          <div className="demo-box">
            <span>Quick demo fill:</span>
            <div style={{ display: 'flex', gap: '0.45rem' }}>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => fillDemo('patient@medislot.com', 'Patient@123')}
              >
                Demo Patient
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => fillDemo('doctor@medislot.com', 'Doctor@123')}
              >
                Demo Doctor
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
