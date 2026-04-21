import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Login() {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:8080/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('token', data.token);
        localStorage.setItem('role', data.role);
        localStorage.setItem('user_id', data.id);
        alert('Welcome ' + data.name + '!');
        navigate('/'); // Redirect to dashboard based on role later
      } else {
        alert('Invalid email or password');
      }
    } catch (error) {
      console.error(error);
      alert('Failed to connect to backend server');
    }
  };

  return (
    <div className="animate-fade-in flex justify-center mt-8">
      <div className="glass-card w-full" style={{ maxWidth: '400px' }}>
        <h2 className="text-center mb-8 title-gradient" style={{ fontSize: '2rem' }}>Welcome Back</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input type="email" name="email" className="form-input" value={formData.email} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input type="password" name="password" className="form-input" value={formData.password} onChange={handleChange} required />
          </div>
          <button type="submit" className="btn btn-primary mt-4" style={{ padding: '12px' }}>Sign In</button>
        </form>
        <p className="text-center mt-4" style={{ color: 'var(--text-muted)' }}>
          Don't have an account? <Link to="/register" style={{ color: 'var(--secondary)' }}>Sign up</Link>
        </p>
      </div>
    </div>
  );
}
