import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, PackageCheck } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { token, role, login } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(''); const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  if (token) return <Navigate to={role === 'agent' ? '/agent' : role === 'customer' ? '/dashboard' : '/access-denied'} replace />;
  const change = (key) => (event) => setForm({ ...form, [key]: event.target.value });
  const submit = async (event) => {
    event.preventDefault(); setError('');
    if (form.password !== form.confirmPassword) { setError('Your passwords do not match.'); return; }
    setLoading(true);
    try {
      await api.post('/api/v1/auth/register', { name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), password: form.password });
      const { data } = await api.post('/api/v1/auth/login', { email: form.email.trim(), password: form.password });
      login(data.token, data.user); navigate('/dashboard', { replace: true });
    } catch (err) { setError(err.response?.data?.message || 'We could not create your account. Please try again.'); }
    finally { setLoading(false); }
  };
  return <div className="auth-page">
    <aside className="auth-aside"><Link className="brand brand-light" to="/"><span className="brand-mark"><PackageCheck size={19} /></span><span>swiftparcel<span className="brand-period">.</span></span></Link><div className="auth-aside-copy"><span className="kicker">A CLEARER WAY TO SEND</span><h1>Make room for<br />what’s next.</h1><p>Set up your account and bring the moving pieces of delivery into one calm, useful place.</p></div><div className="aside-note"><span className="aside-line" />One account. A clearer view of every parcel.</div></aside>
    <main className="auth-main"><div className="auth-form-wrap register-wrap"><div className="mobile-brand"><Link className="brand" to="/"><span className="brand-mark"><PackageCheck size={19} /></span><span>swiftparcel<span className="brand-period">.</span></span></Link></div><span className="kicker">GET STARTED</span><h2>Create your account</h2><p className="auth-subtitle">A few details and you’ll be ready to book.</p>
      <form className="form-stack" onSubmit={submit}>
        <label>Full name<input autoComplete="name" value={form.name} onChange={change('name')} placeholder="Your name" required minLength={2} /></label>
        <label>Email address<input type="email" autoComplete="email" value={form.email} onChange={change('email')} placeholder="you@company.com" required /></label>
        <label>Phone number <span className="optional">Optional</span><input type="tel" autoComplete="tel" value={form.phone} onChange={change('phone')} placeholder="+91 98765 43210" /></label>
        <div className="field-grid"><label>Password<span className="password-field"><input type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={form.password} onChange={change('password')} placeholder="At least 6 characters" required minLength={6} /><button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label><label>Confirm password<input type="password" autoComplete="new-password" value={form.confirmPassword} onChange={change('confirmPassword')} placeholder="Enter it again" required /></label></div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button button-primary button-wide" disabled={loading}>{loading ? <><span className="spinner" /> Creating account…</> : <>Create account <ArrowRight size={17} /></>}</button>
      </form><p className="auth-switch">Already have an account? <Link to="/">Sign in</Link></p>
    </div><div className="auth-foot">Your details stay attached to your account</div></main>
  </div>;
}
