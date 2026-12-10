import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();
  const submit = async (event) => {
    event.preventDefault(); setError('');
    if (form.password !== form.confirmPassword) {
      setError('Your passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await register({ name: form.name, email: form.email, password: form.password });
      navigate('/', { state: { notice: 'Your ShopEase account is ready. Happy browsing!' } });
    }
    catch (err) { setError(err.response?.data?.message || 'Registration failed'); }
    finally { setLoading(false); }
  };
  return (
    <div className="auth-page">
      <div className="auth-card">
        <span className="section-kicker">YOUR NEXT GOOD FIND</span>
        <h2>Create account</h2><p className="muted-copy">Join ShopEase today</p>
        {error && <div className="notice notice-error" role="alert">{error}</div>}
        <form onSubmit={submit}>
          <label className="field-label" htmlFor="register-name">Name</label>
          <input id="register-name" className="field mb-3" autoComplete="name" value={form.name} onChange={e => setForm({...form,name:e.target.value})} required minLength="2" />
          <label className="field-label" htmlFor="register-email">Email</label>
          <input id="register-email" className="field mb-3" type="email" autoComplete="email" value={form.email} onChange={e => setForm({...form,email:e.target.value})} required />
          <label className="field-label" htmlFor="register-password">Password</label>
          <input id="register-password" className="field mb-3" type="password" autoComplete="new-password" value={form.password} onChange={e => setForm({...form,password:e.target.value})} required minLength="6" />
          <label className="field-label" htmlFor="register-confirm-password">Confirm password</label>
          <input id="register-confirm-password" className="field mb-4" type="password" autoComplete="new-password" value={form.confirmPassword} onChange={e => setForm({...form,confirmPassword:e.target.value})} required minLength="6" />
          <button className="button button-primary w-full" disabled={loading}>{loading ? 'Creating account…' : 'Create account'}</button>
        </form>
        <p className="auth-switch">Already have an account? <Link to="/login">Login</Link></p>
      </div>
    </div>
  );
}
