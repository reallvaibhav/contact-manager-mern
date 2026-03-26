import { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

export default function Register({ setAuth }) {
  const [inputs, setInputs] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const { email, password } = inputs;

  const onChange = e => setInputs({ ...inputs, [e.target.name]: e.target.value });

  const onSubmit = async e => {
    e.preventDefault();
    try {
      const res = await axios.post('/api/auth/register', { email, password });
      localStorage.setItem('token', res.data.token);
      setAuth(true);
    } catch (err) {
      setError(err.response?.data?.msg || 'Registration failed');
    }
  };

  return (
    <div className="card" style={{ maxWidth: '400px', margin: '4rem auto' }}>
      <h2 className="title">Register Account</h2>
      {error && <p className="error">{error}</p>}
      <form onSubmit={onSubmit}>
        <div className="form-group">
          <label className="form-label">Email</label>
          <input type="email" name="email" value={email} onChange={onChange} className="form-input" required />
        </div>
        <div className="form-group">
          <label className="form-label">Password</label>
          <input type="password" name="password" value={password} onChange={onChange} className="form-input" required minLength="6" />
        </div>
        <button type="submit" className="btn" style={{ width: '100%' }}>Register</button>
      </form>
      <p className="text-center mt-2">
        Already have an account? <Link to="/login" className="link">Login</Link>
      </p>
    </div>
  );
}
