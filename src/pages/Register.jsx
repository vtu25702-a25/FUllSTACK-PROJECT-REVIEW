import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'STUDENT'
  });
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // For now, we just simulate the request, or we can make the actual API call
      const response = await fetch('http://localhost:8080/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (response.ok) {
        alert('Registration successful! Please login.');
        navigate('/login');
      } else {
        const errorText = await response.text();
        alert('Error: ' + errorText);
      }
    } catch (error) {
      console.error(error);
      alert('Failed to connect to backend server');
    }
  };

  return (
    <div className="animate-fade-in flex justify-center mt-8">
      <div className="glass-card w-full" style={{ maxWidth: '450px' }}>
        <h2 className="text-center mb-8 title-gradient" style={{ fontSize: '2rem' }}>Create Account</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input type="text" name="name" className="form-input" value={formData.name} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input type="email" name="email" className="form-input" value={formData.email} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input type="password" name="password" className="form-input" value={formData.password} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">I am a...</label>
            <select name="role" className="form-input" value={formData.role} onChange={handleChange} style={{ backgroundColor: 'rgba(15, 23, 42, 0.8)' }}>
              <option value="STUDENT">Job Seeker (Student)</option>
              <option value="EMPLOYER">Employer / Recruiter</option>
            </select>
          </div>
          <button type="submit" className="btn btn-primary mt-4" style={{ padding: '12px' }}>Sign Up</button>
        </form>
        <p className="text-center mt-4 text-muted" style={{ color: 'var(--text-muted)' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--secondary)' }}>Log in</Link>
        </p>
      </div>
    </div>
  );
}
