import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, PackageCheck } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  if (token) return <Navigate to={role === 'agent' ? '/agent' : role === 'customer' ? '/dashboard' : '/access-denied'} replace />;

  const submit = async (event) => {
    event.preventDefault(); setError(''); setLoading(true);
    try {
      const { data } = await api.post('/api/v1/auth/login', { email: email.trim(), password });
      login(data.token, data.user);
      navigate(location.state?.from?.pathname || (data.user.role === 'agent' ? '/agent' : '/dashboard'), { replace: true });
    } catch (err) { setError(err.response?.data?.message || 'We could not sign you in. Check your details and try again.'); }
    finally { setLoading(false); }
  };

  return <div className="auth-page">
    <aside className="auth-aside">
      <Link className="brand brand-light" to="/"><span className="brand-mark"><PackageCheck size={19} /></span><span>swiftparcel<span className="brand-period">.</span></span></Link>
      <div className="auth-aside-copy"><span className="kicker">DELIVERY, WITHOUT THE GUESSWORK</span><h1>Good things are<br />on their way.</h1><p>Book a pickup, follow every milestone, and keep your deliveries moving with a little more clarity.</p></div>
      <div className="aside-note"><span className="aside-line" />Thoughtful logistics for everyday business.</div>
    </aside>
    <main className="auth-main"><div className="auth-form-wrap">
      <div className="mobile-brand"><Link className="brand" to="/"><span className="brand-mark"><PackageCheck size={19} /></span><span>swiftparcel<span className="brand-period">.</span></span></Link></div>
      <span className="kicker">WELCOME BACK</span><h2>Sign in to your account</h2><p className="auth-subtitle">Your parcels and bookings are right where you left them.</p>
      <form className="form-stack" onSubmit={submit}>
        <label>Email address<input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" required /></label>
        <label>Password<span className="password-field"><input type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required minLength={6} /><button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button button-primary button-wide" disabled={loading}>{loading ? <><span className="spinner" /> Signing in…</> : <>Sign in <ArrowRight size={17} /></>}</button>
      </form>
      <p className="auth-switch">New to SwiftParcel? <Link to="/register">Create an account</Link></p>
    </div><div className="auth-foot">Secure access to your delivery workspace</div></main>
  </div>;
}
