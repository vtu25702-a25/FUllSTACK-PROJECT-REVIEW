import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

export default function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [applicationStatus, setApplicationStatus] = useState(null);
  const [role, setRole] = useState(null);
  const token = localStorage.getItem('token');

  useEffect(() => {
    setRole(localStorage.getItem('role'));

    // Fetch Job Details
    fetch(`http://localhost:8080/api/jobs/public/${id}`)
      .then(res => {
        if (!res.ok) throw new Error('Job not found');
        return res.json();
      })
      .then(data => setJob(data))
      .catch(err => {
        console.error(err);
        alert('Job not found!');
        navigate('/');
      });

    // If student, check if applied
    if (token && localStorage.getItem('role') === 'STUDENT') {
      fetch(`http://localhost:8080/api/applications/student`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(apps => {
          if (Array.isArray(apps)) {
            const currentApp = apps.find(app => String(app.job?.id) === String(id));
            if (currentApp) setApplicationStatus(currentApp.status);
          }
        })
        .catch(console.error);
    }
  }, [id, navigate, token]);

  const handleApply = async () => {
    if (!token) {
      alert('You must be logged in to apply.');
      navigate('/login');
      return;
    }
    if (role !== 'STUDENT') {
      alert('Only job seekers can apply.');
      return;
    }
    
    try {
      const res = await fetch(`http://localhost:8080/api/applications/apply/${id}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        alert('Applied Successfully!');
        setApplicationStatus('APPLIED');
      } else {
        const text = await res.text();
        alert('Error applying: ' + text);
      }
    } catch (e) {
      console.error(e);
      alert('Network Error');
    }
  }

  if (!job) return <div className="text-center mt-8">Loading...</div>;

  return (
    <div className="animate-fade-in mt-8 max-w-4xl mx-auto">
      <div className="glass-card p-8">
        <h1 className="title-gradient mb-2" style={{ fontSize: '2.5rem' }}>{job.title}</h1>
        <div className="flex flex-wrap gap-6 text-muted mb-8 pb-8 border-b" style={{ borderColor: 'var(--glass-border)' }}>
          <span className="flex items-center gap-2">💰 {job.salary}</span>
          <span className="flex items-center gap-2">📍 {job.location || 'Remote'}</span>
          <span className="flex items-center gap-2">🏷️ {job.category || 'General'}</span>
          <span className="flex items-center gap-2">⏱️ {job.experience || 'Any Experience'}</span>
        </div>

        <div className="mb-8">
          <h2 className="font-bold mb-4" style={{ fontSize: '1.5rem', color: 'var(--text-main)' }}>Job Description</h2>
          <div style={{ padding: '24px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', lineHeight: '1.8' }}>
            <p style={{ whiteSpace: 'pre-line' }}>{job.description}</p>
          </div>
        </div>

        <div className="mb-8">
          <h2 className="font-bold mb-4" style={{ fontSize: '1.5rem', color: 'var(--text-main)' }}>Required Skills</h2>
          <div className="flex flex-wrap gap-3">
            {job.skills.split(',').map((skill, index) => (
              <span key={index} style={{ padding: '8px 16px', borderRadius: '24px', fontSize: '0.95rem', fontWeight: 500, backgroundColor: 'rgba(78, 54, 226, 0.08)', color: 'var(--primary)', border: '1px solid rgba(78, 54, 226, 0.2)' }}>
                {skill.trim()}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-8 pt-6 border-t flex justify-end" style={{ borderColor: 'var(--glass-border)' }}>
          {role === 'EMPLOYER' ? (
             <span className="text-muted">You are logged in as an Employer.</span>
          ) : applicationStatus ? (
             <div style={{ padding: '10px 20px', borderRadius: '8px', background: applicationStatus === 'ACCEPTED' ? 'rgba(16, 185, 129, 0.2)' : applicationStatus === 'REJECTED' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(99, 102, 241, 0.2)', border: '1px solid var(--glass-border)', fontSize: '1.1rem', fontWeight: 'bold' }}>
               Application Status: <span className="title-gradient">{applicationStatus}</span>
             </div>
          ) : (
            <button onClick={handleApply} className="btn btn-primary" style={{ padding: '12px 32px', fontSize: '1.1rem' }}>
              Apply Now
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
