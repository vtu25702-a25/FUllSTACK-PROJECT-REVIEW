import { useState, useEffect } from 'react';
import { Search, Briefcase, Users, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Home() {
  const [allJobs, setAllJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [titleQuery, setTitleQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    // Fetch all public jobs on load
    const fetchJobs = async () => {
      try {
        const res = await fetch('http://localhost:8080/api/jobs/public');
        if (res.ok) {
          const data = await res.json();
          setAllJobs(data);
        }
      } catch (err) {
        console.error("Failed to fetch public jobs", err);
      }
    };
    fetchJobs();
  }, []);

  const handleSearch = () => {
    const results = allJobs.filter(job => {
      const matchTitle = job.title.toLowerCase().includes(titleQuery.toLowerCase()) || 
                         job.description.toLowerCase().includes(titleQuery.toLowerCase()) ||
                         job.skills.toLowerCase().includes(titleQuery.toLowerCase());
      const matchLocation = locationQuery === '' || (job.location && job.location.toLowerCase().includes(locationQuery.toLowerCase()));
      return matchTitle && matchLocation;
    });
    setFilteredJobs(results);
    setHasSearched(true);
  };

  return (
    <div className="animate-fade-in flex flex-col gap-6">
      <section className="text-center mb-8">
        <h1 style={{ fontSize: '3rem', marginBottom: '1rem', color: 'var(--primary)', fontWeight: 'bold' }}>
          Find Your Next Dream Job
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto' }}>
          Connect with top employers and discover opportunities that match your passion.
        </p>
      </section>

      <section className="card p-8 flex flex-col items-center gap-4">
        <div className="flex w-full max-w-2xl gap-4">
          <input 
            type="text" 
            className="form-input flex-1" 
            placeholder="Job title, keywords, or skills" 
            value={titleQuery}
            onChange={(e) => setTitleQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <input 
            type="text" 
            className="form-input flex-1" 
            placeholder="City or remote" 
            value={locationQuery}
            onChange={(e) => setLocationQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <button className="btn btn-primary" onClick={handleSearch}>
            <Search size={20} style={{ marginRight: '8px' }} /> Search
          </button>
        </div>
      </section>

      {hasSearched && (
        <section className="mt-4">
          <h2 className="mb-4 text-center">Search Results ({filteredJobs.length})</h2>
          {filteredJobs.length === 0 ? (
            <p className="text-center text-muted">No jobs match your search criteria.</p>
          ) : (
            <div className="flex flex-col gap-4 max-w-4xl mx-auto">
              {filteredJobs.map(job => (
                <div key={job.id} className="card p-4">
                  <div className="flex justify-between items-center">
                    <h3 style={{ color: 'var(--primary)', fontWeight: 'bold', fontSize: '1.2rem' }}>{job.title}</h3>
                    <Link to={`/jobs/${job.id}`} className="btn btn-outline" style={{ padding: '6px 16px' }}>View Details</Link>
                  </div>
                  <p className="mt-2 text-muted">{job.description}</p>
                  <div className="mt-4 flex flex-wrap gap-4" style={{ fontSize: '0.9rem' }}>
                    <span style={{ color: 'var(--card-blue)', fontWeight: 600 }}>💰 {job.salary}</span>
                    <span className="font-bold">📍 {job.location || 'Remote'}</span>
                    <span className="text-muted">🛠️ {job.skills}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
      
      {!hasSearched && (
        <section className="mt-8">
          <div className="grid-container" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
            <div className="card text-center">
              <Briefcase size={40} color="var(--primary)" className="mx-auto mb-4" />
              <h3 style={{ color: 'var(--primary)', fontWeight: 'bold' }}>10,000+</h3>
              <p className="font-bold text-muted mt-2">Active Jobs</p>
            </div>
            <div className="card text-center">
              <Users size={40} color="var(--primary)" className="mx-auto mb-4" />
              <h3 style={{ color: 'var(--primary)', fontWeight: 'bold' }}>50,000+</h3>
              <p className="font-bold text-muted mt-2">Candidates</p>
            </div>
            <div className="card text-center">
              <TrendingUp size={40} color="var(--primary)" className="mx-auto mb-4" />
              <h3 style={{ color: 'var(--primary)', fontWeight: 'bold' }}>5,000+</h3>
              <p className="font-bold text-muted mt-2">Companies</p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
