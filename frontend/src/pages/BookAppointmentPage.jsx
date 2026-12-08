import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

const ALLOWED_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

export default function BookAppointmentPage() {
  const [doctors, setDoctors] = useState([]);
  const [doctorsLoading, setDoctorsLoading] = useState(true);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [visitType, setVisitType] = useState('in-person');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState(null);

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;

    async function loadDoctors() {
      setDoctorsLoading(true);
      try {
        const data = await apiRequest('/doctors');
        if (!isMounted) return;
        const list = data.doctors || [];
        setDoctors(list);
        const firstAvailable = list.find((d) => d.isAvailable) || list[0];
        if (firstAvailable) {
          setDoctorId(firstAvailable._id);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Failed to load doctor list.');
        }
      } finally {
        if (isMounted) {
          setDoctorsLoading(false);
        }
      }
    }

    loadDoctors();
    return () => {
      isMounted = false;
    };
  }, []);

  // Derive payable fee during render instead of storing in separate state
  const selectedDoctor = doctors.find((doc) => doc._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setConfirmation(null);
    setSubmitting(true);

    try {
      const data = await apiRequest('/appointments', {
        method: 'POST',
        token,
        body: { doctorId, date, timeSlot, visitType },
      });
      setConfirmation(data.appointment);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.message || 'Could not book appointment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const todayISO = new Date().toISOString().split('T')[0];

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Book an Appointment</h1>
          <p className="page-subtitle">
            Choose a specialist, morning time slot, and visit mode.
          </p>
        </div>
        <Link to="/my-appointments" className="btn btn-secondary">
          View My Bookings
        </Link>
      </div>

      <div className="card">
        {doctorsLoading && <p>Loading available doctors…</p>}
        {error && <div className="alert alert-error">{error}</div>}

        {confirmation && (
          <div className="alert alert-success">
            Appointment confirmed! Reference No:{' '}
            <strong>{confirmation.appointmentNo}</strong> (Fee: ₹{confirmation.fee}).{' '}
            <Link to="/my-appointments" style={{ fontWeight: 700, color: '#065f46' }}>
              See it in My Appointments →
            </Link>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="doctor" className="form-label">
              Select Specialist
            </label>
            <select
              id="doctor"
              className="form-control"
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              disabled={doctorsLoading}
              required
            >
              <option value="">-- Choose a doctor --</option>
              {doctors.map((doc) => (
                <option key={doc._id} value={doc._id}>
                  {doc.name} ({doc.specialization}) — ₹{doc.consultationFee}
                  {!doc.isAvailable ? ' [Unavailable]' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="date" className="form-label">
              Appointment Date
            </label>
            <input
              id="date"
              type="date"
              className="form-control"
              value={date}
              min={todayISO}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="timeSlot" className="form-label">
              Morning Time Slot
            </label>
            <select
              id="timeSlot"
              className="form-control"
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              required
            >
              {ALLOWED_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="visitType" className="form-label">
              Visit Type
            </label>
            <select
              id="visitType"
              className="form-control"
              value={visitType}
              onChange={(e) => setVisitType(e.target.value)}
              required
            >
              <option value="in-person">In-Person Consultation (Standard Fee)</option>
              <option value="video">Video Consultation (20% Discount)</option>
            </select>
          </div>

          <div className="fee-preview">
            <span>Payable fee:</span>
            <span className="fee-amount">
              ₹{payableFee !== null ? payableFee : '___'}
            </span>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={submitting || doctorsLoading || !doctorId}
          >
            {submitting ? 'Booking Appointment…' : 'Confirm Appointment Booking'}
          </button>
        </form>
      </div>
    </div>
  );
}
