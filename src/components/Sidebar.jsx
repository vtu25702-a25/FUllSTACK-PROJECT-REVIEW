import { Link, useLocation } from 'react-router-dom';
import { Briefcase, Home, Search, FileText, MessageSquare, PieChart, Newspaper } from 'lucide-react';

export default function Sidebar() {
  const location = useLocation();
  const role = localStorage.getItem('role');

  const links = [
    { name: 'Dashboard', path: '/dashboard', icon: Home },
    { name: 'Search Job', path: '/', icon: Search },
    ...(role !== 'EMPLOYER' ? [{ name: 'Applications', path: '/applications', icon: FileText }] : []),
    { name: 'Message', path: '/message', icon: MessageSquare },
    { name: 'Statistics', path: '/statistics', icon: PieChart },
    { name: 'News', path: '/news', icon: Newspaper },
  ];

  return (
    <div className="sidebar">
      <Link to="/" className="sidebar-logo">
        <Briefcase size={32} style={{ marginRight: '12px' }} />
        <span>Jobie</span>
      </Link>
      <div className="sidebar-nav mt-4">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname === link.path;
          return (
            <Link 
              to={link.path} 
              key={link.name} 
              className={`sidebar-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={20} style={{ marginRight: '16px' }} />
              {link.name}
            </Link>
          );
        })}
      </div>
      <div style={{ marginTop: 'auto', padding: '0 32px', fontSize: '0.8rem', opacity: 0.5 }}>
        Jobie Job Portal Dashboard<br/>
        © 2026 All Rights Reserved
      </div>
    </div>
  );
}
