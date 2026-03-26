import { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

export default function Login({ setAuth }) {
  const [inputs, setInputs] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const { email, password } = inputs;

  const onChange = e => setInputs({ ...inputs, [e.target.name]: e.target.value });

  const onSubmit = async e => {
    e.preventDefault();
    try {
      const res = await axios.post('/api/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      setAuth(true);
    } catch (err) {
      setError(err.response?.data?.msg || 'Login failed');
    }
  };

  return (
    <div className="card" style={{ maxWidth: '400px', margin: '4rem auto' }}>
      <h2 className="title">Login to Contacts</h2>
      {error && <p className="error">{error}</p>}
      <form onSubmit={onSubmit}>
        <div className="form-group">
          <label className="form-label">Email</label>
          <input type="email" name="email" value={email} onChange={onChange} className="form-input" required />
        </div>
        <div className="form-group">
          <label className="form-label">Password</label>
          <input type="password" name="password" value={password} onChange={onChange} className="form-input" required />
        </div>
        <button type="submit" className="btn" style={{ width: '100%' }}>Login</button>
      </form>
      <p className="text-center mt-2">
        Don't have an account? <Link to="/register" className="link">Register</Link>
      </p>
      <div style={{ marginTop: '2rem', padding: '1rem', background: '#f5f5f5', borderRadius: '4px', fontSize: '0.9rem' }}>
        <strong>Demo Credentials:</strong><br />
        Email: demo@example.com<br />
        Password: password123
      </div>
    </div>
  );
}
