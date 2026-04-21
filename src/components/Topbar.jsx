import { Search, Bell, MessageCircle, Menu, LogOut, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Topbar() {
  const navigate = useNavigate();
  const userName = localStorage.getItem('name') || 'Guest';
  const role = localStorage.getItem('role');
  const token = localStorage.getItem('token');

  const handleAuthAction = () => {
    if (token) {
      localStorage.clear();
      navigate('/login');
    } else {
      navigate('/login');
    }
  };

  return (
    <div className="topbar">
      <div className="flex items-center gap-4">
        <Menu size={24} style={{ cursor: 'pointer' }} />
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Dashboard</h2>
      </div>

      <div className="search-bar">
        <input type="text" placeholder="Search something here..." />
        <Search size={20} color="var(--text-muted)" />
      </div>

      <div className="flex items-center gap-6">
        {token ? (
          <>
            <div className="flex items-center gap-3">
              <div style={{ background: '#e0e0e0', borderRadius: '50%', padding: '8px' }}>
                <User size={24} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span className="font-bold">{userName}</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {role === 'EMPLOYER' ? 'Recruiter' : role === 'STUDENT' ? 'Candidate' : 'Guest Account'}
                </span>
              </div>
            </div>
          </>
        ) : (
          <span className="text-muted">Not Logged In</span>
        )}
        <button className="btn btn-outline" style={{ padding: '8px 16px' }} onClick={handleAuthAction}>
          {token ? <><LogOut size={16} className="mr-2" style={{ marginRight: '8px' }}/> Logout</> : 'Login'}
        </button>
      </div>
    </div>
  );
}
