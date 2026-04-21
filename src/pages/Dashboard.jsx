import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Calendar, Briefcase, User, Mail } from 'lucide-react';

export default function Dashboard() {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [role, setRole] = useState('');
  const [userName, setUserName] = useState('');
  const [formData, setFormData] = useState({
    title: '', description: '', skills: '', salary: '', location: '', category: '', experience: ''
  });
  
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userRole = localStorage.getItem('role');
    const name = localStorage.getItem('name');
    if (!token) {
      navigate('/login');
      return;
    }
    setRole(userRole);
    setUserName(name || (userRole === 'EMPLOYER' ? 'Recruiter' : 'Job Seeker'));
    fetchDashboardData(token, userRole);
  }, [navigate]);

  const fetchDashboardData = async (token, userRole) => {
    try {
      const endpoint = userRole === 'EMPLOYER' ? '/api/jobs/employer' : '/api/jobs/public';
      const res = await fetch(`http://localhost:8080${endpoint}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) setJobs(await res.json());

      if (userRole === 'STUDENT') {
        const appRes = await fetch(`http://localhost:8080/api/applications/student`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (appRes.ok) setApplications(await appRes.json());
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleCreateJob = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    const res = await fetch('http://localhost:8080/api/jobs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(formData)
    });
    if (res.ok) {
      alert('Job Created successfully!');
      setFormData({ title: '', description: '', skills: '', salary: '', location: '', category: '', experience: '' });
      fetchDashboardData(token, role);
    } else {
      alert('Failed to create job');
    }
  };

  const getApplicationForJob = (jobId) => applications.find(app => String(app.job?.id) === String(jobId));

  return (
    <div className="animate-fade-in flex flex-col gap-6">

      <div style={{ padding: '10px 0' }}>
        <h1 style={{ fontSize: '2rem', color: 'var(--primary)', fontWeight: 800 }}>
          Hey welcome, {userName}! 👋
        </h1>
        <p className="text-muted text-lg mt-1">Here is what is happening with your job portal today.</p>
      </div>

      {/* Top Stat Cards */}
      <div className="grid-container" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
        <div className="card text-white flex justify-between items-center" style={{ backgroundColor: 'var(--card-blue)' }}>
          <div style={{ background: 'rgba(255,255,255,0.2)', padding: '16px', borderRadius: '16px' }}><Calendar size={32} /></div>
          <div className="text-right">
            <div style={{ opacity: 0.9 }}>{role === 'EMPLOYER' ? 'Total Applicants' : 'Active Listings'}</div>
            <div style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>{role === 'EMPLOYER' ? '86' : '10k+'}</div>
          </div>
        </div>
        <div className="card text-white flex justify-between items-center" style={{ backgroundColor: 'var(--card-cyan)' }}>
          <div style={{ background: 'rgba(255,255,255,0.2)', padding: '16px', borderRadius: '16px' }}><Briefcase size={32} /></div>
          <div className="text-right">
            <div style={{ opacity: 0.9 }}>{role === 'EMPLOYER' ? 'Jobs Created' : 'Application Sent'}</div>
            <div style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>{role === 'EMPLOYER' ? jobs.length : applications.length}</div>
          </div>
        </div>
        <div className="card text-white flex justify-between items-center" style={{ backgroundColor: 'var(--card-green)' }}>
          <div style={{ background: 'rgba(255,255,255,0.2)', padding: '16px', borderRadius: '16px' }}><User size={32} /></div>
          <div className="text-right">
            <div style={{ opacity: 0.9 }}>Profile Viewed</div>
            <div style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>824</div>
          </div>
        </div>
        <div className="card text-white flex justify-between items-center" style={{ backgroundColor: 'var(--card-lime)' }}>
          <div style={{ background: 'rgba(255,255,255,0.2)', padding: '16px', borderRadius: '16px' }}><Mail size={32} /></div>
          <div className="text-right">
            <div style={{ opacity: 0.9 }}>Unread Message</div>
            <div style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>0</div>
          </div>
        </div>
      </div>

      <div className="grid-container" style={{ gridTemplateColumns: role === 'EMPLOYER' ? '1fr 2fr' : '1fr' }}>
        
        {/* Post a Job Section (For Employers Only) */}
        {role === 'EMPLOYER' && (
          <div className="card" style={{ height: 'fit-content' }}>
            <h2 className="mb-4">Post a New Job</h2>
            <form onSubmit={handleCreateJob} className="flex flex-col gap-4">
              <input type="text" name="title" placeholder="Job Title" className="form-input" value={formData.title} onChange={handleChange} required />
              <input type="text" name="salary" placeholder="Salary" className="form-input" value={formData.salary} onChange={handleChange} required />
              <textarea name="description" placeholder="Job Description..." className="form-input" rows="3" value={formData.description} onChange={handleChange} required></textarea>
              <input type="text" name="skills" placeholder="Skills (Comma separated)" className="form-input" value={formData.skills} onChange={handleChange} required />
              <input type="text" name="location" placeholder="Location" className="form-input" value={formData.location} onChange={handleChange} />
              <button type="submit" className="btn btn-primary mt-2 flex justify-center items-center py-3">Publish Vacancy</button>
            </form>
          </div>
        )}

        {/* Jobs List Area */}
        <div className="flex flex-col gap-6">
          <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-100">
             <h3 className="font-bold text-xl">{role === 'EMPLOYER' ? 'Your Posted Vacancies' : 'Available Recommend Jobs'}</h3>
             <span className="text-muted">{role === 'STUDENT' ? jobs.filter(job => !getApplicationForJob(job.id)).length : jobs.length} jobs found</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
             {(role === 'STUDENT' ? jobs.filter(job => !getApplicationForJob(job.id)) : jobs).map(job => (
               <div key={job.id} className="card flex flex-col justify-between" style={{ padding: '20px' }}>
                 <div>
                   <div className="flex justify-between items-start mb-4">
                     <div>
                       <div className="text-muted mb-1" style={{ fontSize: '0.85rem' }}>{job.category || 'Technology'}</div>
                       <h4 className="font-bold" style={{ fontSize: '1.2rem', color: 'var(--primary)', lineHeight: '1.2' }}>{job.title}</h4>
                     </div>
                     <div style={{ background: 'rgba(78, 54, 226, 0.1)', color: 'var(--primary)', borderRadius: '12px', padding: '10px' }}>
                        <Briefcase size={20} />
                     </div>
                   </div>
                   <div className="font-bold mb-3" style={{ fontSize: '1.1rem' }}>{job.salary}</div>
                   <p className="text-muted mb-4" style={{ fontSize: '0.9rem', display: '-webkit-box', WebkitLineClamp: '2', WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                     {job.description}
                   </p>
                 </div>
                 
                 <div className="flex justify-between items-center pt-4 border-t" style={{ borderColor: 'var(--border)', marginTop: 'auto' }}>
                   <span style={{ fontSize: '0.8rem', background: 'var(--primary-bg)', color: 'var(--primary)', padding: '6px 14px', borderRadius: '16px', fontWeight: 'bold' }}>
                     {job.location || 'Remote'}
                   </span>
                   <Link to={`/jobs/${job.id}`} className="text-muted hover:text-primary" style={{ fontSize: '0.9rem', fontWeight: 600 }}>See Details →</Link>
                 </div>
               </div>
             ))}
             {jobs.length === 0 && <div className="text-muted">No jobs have been populated yet.</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
