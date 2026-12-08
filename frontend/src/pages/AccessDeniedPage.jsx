import { Link } from 'react-router-dom';
import { LockKeyhole } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AccessDeniedPage() {
  const { logout } = useAuth();
  return <main className="access-denied-page"><div className="empty-icon"><LockKeyhole size={23} /></div><span className="kicker">NO WORKSPACE ASSIGNED</span><h1>This account has no available workspace.</h1><p>Ask your administrator to assign a customer or agent role, then sign in again.</p><Link to="/" className="button button-secondary" onClick={logout}>Sign out</Link></main>;
}
