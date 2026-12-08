import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import AppointmentCard from '../components/AppointmentCard';
import { useAuth } from '../context/AuthContext';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

const VISIT_TYPE_OPTIONS = ['All', 'in-person', 'video'];

export default function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;

    async function fetchMyAppointments() {
      setLoading(true);
      setError('');

      try {
        const data = await apiRequest('/appointments/my', { token });
        if (isMounted) {
          setAppointments(data.appointments || []);
        }
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate('/');
          return;
        }
        if (isMounted) {
          setError('Unable to load your appointments. Please try again.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchMyAppointments();
    return () => {
      isMounted = false;
    };
  }, [token, logout, navigate]);

  async function handleCancel(appointmentNo) {
    setActionError('');
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    if (!target) return;

    try {
      const data = await apiRequest(`/appointments/${target._id}/cancel`, {
        method: 'PATCH',
        token,
      });

      const updated = data.appointment;
      setAppointments((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setActionError(err.message || 'Failed to cancel appointment.');
    }
  }

  const filteredAppointments = appointments.filter(
    (a) =>
      (statusFilter === 'All' || a.status === statusFilter) &&
      (visitTypeFilter === 'All' || a.visitType === visitTypeFilter)
  );

  const activeBookedCount = appointments.filter((a) => a.status === 'booked').length;
  const videoCount = appointments.filter((a) => a.visitType === 'video').length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Appointments</h1>
          <p className="page-subtitle">
            Track upcoming consultations, filter by status or visit mode, and manage bookings.
          </p>
        </div>
        <Link to="/book" className="btn btn-primary">
          + Book New Appointment
        </Link>
      </div>

      {!loading && !error && (
        <div className="stats-strip">
          <div className="stat-box">
            <div className="stat-label">Total Bookings</div>
            <div className="stat-value">{appointments.length}</div>
          </div>
          <div className="stat-box">
            <div className="stat-label">Active Booked</div>
            <div className="stat-value">{activeBookedCount}</div>
          </div>
          <div className="stat-box">
            <div className="stat-label">Video Visits</div>
            <div className="stat-value">{videoCount}</div>
          </div>
        </div>
      )}

      <div className="filters-bar">
        <div className="filter-item">
          <label htmlFor="status-filter" className="form-label">
            Filter by Status
          </label>
          <select
            id="status-filter"
            className="form-control"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-item">
          <label htmlFor="type-filter" className="form-label">
            Filter by Visit Type
          </label>
          <select
            id="type-filter"
            className="form-control"
            value={visitTypeFilter}
            onChange={(e) => setVisitTypeFilter(e.target.value)}
          >
            {VISIT_TYPE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && <div className="card">Loading your appointments…</div>}
      {error && <div className="alert alert-error">{error}</div>}
      {actionError && <div className="alert alert-error">{actionError}</div>}

      {!loading && !error && filteredAppointments.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '2.25rem 1.5rem' }}>
          <h3 style={{ marginTop: 0 }}>No appointments found</h3>
          <p style={{ color: 'var(--muted)', marginBottom: '1.25rem' }}>
            {appointments.length === 0
              ? 'You have not booked any clinic visits yet.'
              : 'No bookings match the selected filters.'}
          </p>
          <Link to="/book" className="btn btn-primary">
            Book an Appointment
          </Link>
        </div>
      )}

      {!loading && !error && filteredAppointments.length > 0 && (
        <div className="appointments-grid">
          {filteredAppointments.map((appt) => (
            <AppointmentCard
              key={appt._id || appt.appointmentNo}
              appointmentNo={appt.appointmentNo}
              doctorName={appt.doctorId?.name || 'Assigned Doctor'}
              date={appt.date}
              timeSlot={appt.timeSlot}
              visitType={appt.visitType}
              status={appt.status}
              fee={appt.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
