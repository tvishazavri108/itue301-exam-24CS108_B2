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
        <div>
          <h1 className="page-title">Doctor Consultation Panel</h1>
          <p className="page-subtitle">
            Lazy-loaded doctor workspace for managing patient visit transitions.
          </p>
        </div>
        <span className="nav-user">
          <span className="role-dot" />
          {user?.name || 'Doctor'}
        </span>
      </div>

      <div
        style={{
          padding: '1.35rem',
          border: '1px dashed #94a3b8',
          borderRadius: '12px',
          backgroundColor: '#f8fafc',
        }}
      >
        <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>
          Appointment Status Updates (Placeholder)
        </h2>
        <p style={{ marginBottom: '0.5rem', color: '#475569' }}>
          Patient visit progression follows the forward-only clinic workflow via{' '}
          <code>PATCH /api/v1/appointments/:id/status</code>:
        </p>
        <div className="workflow-steps">
          <span className="workflow-chip">booked</span>
          <span>→</span>
          <span className="workflow-chip">checked-in</span>
          <span>→</span>
          <span className="workflow-chip">in-consultation</span>
          <span>→</span>
          <span className="workflow-chip">completed</span>
        </div>
      </div>
    </div>
  );
}
