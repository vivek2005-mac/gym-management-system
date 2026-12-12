import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'member',
    goal: '',
  });
  const [error, setError] = useState('');
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (isRegister) {
        await API.post('/auth/register', form);
        setIsRegister(false);
        setForm({ ...form, password: '' });
        alert('Account ban gaya! Ab login karein.');
        return;
      }

      const res = await API.post('/auth/login', {
        email: form.email,
        password: form.password,
      });
      loginUser(res.data);
      navigate(res.data.user.role === 'trainer' ? '/trainer' : '/member');
    } catch (err) {
      setError(err.response?.data?.message || 'Login/Register failed.');
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div style={{ textAlign: 'center', marginBottom: 22 }}>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 700 }}>
            ⚡ GymPro <span style={{ color: 'var(--accent)' }}>Manager</span>
          </h1>
          <p className="page-subtitle">Workout Plans & Progress Tracking System</p>
        </div>

        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab ${!isRegister ? 'active' : ''}`}
            onClick={() => { setIsRegister(false); setError(''); }}
          >
            Login
          </button>
          <button
            type="button"
            className={`auth-tab ${isRegister ? 'active' : ''}`}
            onClick={() => { setIsRegister(true); setError(''); }}
          >
            Register
          </button>
        </div>

        {error && <div className="error-box">{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {isRegister && (
            <input
              name="name"
              placeholder="Full Name (e.g., Vivek Bisen)"
              value={form.name}
              onChange={handleChange}
              required
            />
          )}

          <input
            name="email"
            type="email"
            placeholder="Email Address"
            value={form.email}
            onChange={handleChange}
            required
          />

          <input
            name="password"
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            required
          />

          {isRegister && (
            <>
              <select name="role" value={form.role} onChange={handleChange}>
                <option value="member">Role: Gym Member</option>
                <option value="trainer">Role: Personal Trainer</option>
              </select>
              <input
                name="goal"
                placeholder="Fitness Goal (e.g., Hypertrophy, Fat Loss)"
                value={form.goal}
                onChange={handleChange}
              />
            </>
          )}

          <button type="submit" className="btn-primary" style={{ marginTop: 6 }}>
            {isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
