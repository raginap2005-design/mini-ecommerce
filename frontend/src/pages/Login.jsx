import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const onSubmit = async (event) => {
    event.preventDefault(); setError(''); setLoading(true);
    try {
      const user = await login(form);
      navigate(user.role === 'admin' ? '/admin' : '/', { state: { notice: `Welcome back, ${user.name}.` } });
    } catch (err) { setError(err.response?.data?.message || 'Login failed'); }
    finally { setLoading(false); }
  };
  return (
    <div className="auth-page">
      <div className="auth-card">
        <span className="section-kicker">WELCOME BACK</span>
        <h2>Welcome back</h2><p className="muted-copy">Sign in to continue shopping</p>
        {error && <div className="notice notice-error" role="alert">{error}</div>}
        <form onSubmit={onSubmit}>
          <label className="field-label" htmlFor="login-email">Email</label>
          <input id="login-email" className="field mb-3" type="email" autoComplete="email" value={form.email} onChange={e => setForm({...form, email:e.target.value})} required />
          <label className="field-label" htmlFor="login-password">Password</label>
          <input id="login-password" className="field mb-4" type="password" autoComplete="current-password" value={form.password} onChange={e => setForm({...form, password:e.target.value})} required minLength="6" />
          <button className="button button-primary w-full" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
        </form>
        <p className="auth-switch">New here? <Link to="/register">Create an account</Link></p>
      </div>
    </div>
  );
}
