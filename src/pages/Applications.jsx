import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Briefcase, CheckCircle, XCircle, Clock } from 'lucide-react';

export default function Applications() {
  const [applications, setApplications] = useState([]);
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(true);
  
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userRole = localStorage.getItem('role');
    
    if (!token) {
      navigate('/login');
      return;
    }
    setRole(userRole);

    if (userRole === 'STUDENT') {
      fetch(`http://localhost:8080/api/applications/student`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(data => {
        setApplications(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
    } else {
      // For employers, they would view applications on a per-job basis
      // We will just show an empty list or a message for now
      setLoading(false);
    }
  }, [navigate]);

  if (role === 'EMPLOYER') {
    return (
      <div className="animate-fade-in flex flex-col gap-6">
        <h1 style={{ fontSize: '2rem', color: 'var(--primary)', fontWeight: 800 }}>Received Applications</h1>
        <div className="card p-8 text-center text-muted">
          Please select a specific job from your Dashboard to view its applicants.
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in flex flex-col gap-6">
      <div style={{ padding: '10px 0' }}>
        <h1 style={{ fontSize: '2rem', color: 'var(--primary)', fontWeight: 800 }}>
          Your Applications
        </h1>
        <p className="text-muted text-lg mt-1">
          You have submitted a total of <span className="font-bold text-main">{applications.length}</span> applications so far.
        </p>
      </div>

      {loading ? (
        <div className="card p-8 text-center text-muted">Loading your applications...</div>
      ) : applications.length === 0 ? (
        <div className="card p-8 text-center flex flex-col items-center justify-center gap-4 py-16">
          <Briefcase size={48} color="var(--border)" />
          <p className="text-muted text-lg">You haven't applied to any jobs yet.</p>
          <Link to="/" className="btn btn-primary mt-2">Browse Jobs</Link>
        </div>
      ) : (
        <div className="grid-container" style={{ gridTemplateColumns: '1fr', gap: '16px' }}>
          {applications.map(app => (
            <div key={app.id} className="card flex justify-between items-center" style={{ padding: '24px' }}>
              <div className="flex gap-4 items-center">
                <div style={{ background: 'var(--primary-bg)', color: 'var(--primary)', borderRadius: '12px', padding: '16px' }}>
                  <Briefcase size={28} />
                </div>
                <div>
                  <h3 className="font-bold" style={{ fontSize: '1.2rem', color: 'var(--primary)' }}>
                    {app.job?.title || 'Unknown Job'}
                  </h3>
                  <div className="flex gap-4 mt-2 text-muted" style={{ fontSize: '0.9rem' }}>
                    <span className="font-bold" style={{ color: 'var(--text-main)' }}>{app.job?.salary}</span>
                    <span>📍 {app.job?.location || 'Remote'}</span>
                    <span>Applied: {new Date(app.appliedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <Link to={`/jobs/${app.job?.id}`} className="text-muted hover:text-primary font-bold" style={{ textDecoration: 'none' }}>
                  View Job
                </Link>
                <div 
                  className="flex items-center gap-2 font-bold" 
                  style={{ 
                    padding: '8px 16px', 
                    borderRadius: '8px', 
                    background: app.status === 'ACCEPTED' ? 'rgba(16, 185, 129, 0.1)' : app.status === 'REJECTED' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(99, 102, 241, 0.1)',
                    color: app.status === 'ACCEPTED' ? '#10b981' : app.status === 'REJECTED' ? '#ef4444' : 'var(--primary)'
                  }}
                >
                  {app.status === 'ACCEPTED' ? <CheckCircle size={18} /> : app.status === 'REJECTED' ? <XCircle size={18} /> : <Clock size={18} />}
                  {app.status === 'APPLIED' ? 'Pending Review' : app.status}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
