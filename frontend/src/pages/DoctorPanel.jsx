import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function DoctorPanel() {
  const { user, role } = useAuth();

  if (role !== 'doctor') {
    return <Navigate to="/my-appointments" replace />;
  }

  return (
    <div className="card">
      <div className="page-header">
        <h1 className="page-title">Doctor Consultation Panel</h1>
        <span className="nav-user">Signed in as {user?.name || 'Doctor'}</span>
      </div>

      <p style={{ color: '#475569' }}>
        Manage patient queue transitions and clinic availability from this workspace.
      </p>

      <div
        style={{
          marginTop: '1.25rem',
          padding: '1.25rem',
          border: '1px dashed #94a3b8',
          borderRadius: '10px',
          backgroundColor: '#f8fafc',
        }}
      >
        <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>
          Appointment Status Updates (Placeholder)
        </h2>
        <p style={{ marginBottom: 0, color: '#64748b' }}>
          Patient visit progression follows the forward-only clinic workflow:{' '}
          <strong>booked → checked-in → in-consultation → completed</strong> via{' '}
          <code>PATCH /api/v1/appointments/:id/status</code>.
        </p>
      </div>
    </div>
  );
}
