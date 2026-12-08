const STATUS_COLOR_MAP = {
  booked: { backgroundColor: '#dbeafe', color: '#1d4ed8', border: '1px solid #93c5fd' },
  'checked-in': { backgroundColor: '#ccfbf1', color: '#0f766e', border: '1px solid #5eead4' },
  'in-consultation': {
    backgroundColor: '#ffedd5',
    color: '#c2410c',
    border: '1px solid #fdba74',
  },
  completed: { backgroundColor: '#dcfce7', color: '#15803d', border: '1px solid #86efac' },
  cancelled: { backgroundColor: '#f3f4f6', color: '#4b5563', border: '1px solid #d1d5db' },
};

function formatDateDDMMYYYY(dateInput) {
  if (!dateInput) return '';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return String(dateInput);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const pillStyle = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.cancelled;

  return (
    <div className="appointment-card">
      <div>
        <div className="appointment-card-header">
          <span className="appointment-no">{appointmentNo}</span>
          <div className="badges-row">
            {visitType === 'video' && <span className="video-tag">VIDEO</span>}
            <span className="status-pill" style={pillStyle}>
              {status}
            </span>
          </div>
        </div>

        <h3 className="appointment-doctor-title">{doctorName}</h3>

        <div className="appointment-meta">
          <div className="meta-row">
            <span className="meta-key">Date</span>
            <span className="meta-val">{formatDateDDMMYYYY(date)}</span>
          </div>
          <div className="meta-row">
            <span className="meta-key">Time Slot</span>
            <span className="meta-val">{timeSlot}</span>
          </div>
          <div className="meta-row">
            <span className="meta-key">Visit Type</span>
            <span className="meta-val">{visitType}</span>
          </div>
          <div className="meta-row">
            <span className="meta-key">Consultation Fee</span>
            <span className="meta-val">₹{fee}</span>
          </div>
        </div>
      </div>

      {status === 'booked' && typeof onCancel === 'function' && (
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => onCancel(appointmentNo)}
        >
          Cancel Appointment
        </button>
      )}
    </div>
  );
}
