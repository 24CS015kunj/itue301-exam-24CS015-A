import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Box, PackagePlus, PackageSearch, Truck } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';

export default function DashboardPage() {
  const { customer, logout } = useAuth(); const navigate = useNavigate();
  const [parcels, setParcels] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  useEffect(() => {
    api.get('/api/v1/parcels/my').then(({ data }) => setParcels(data.parcels)).catch((err) => {
      if (err.response?.status === 401) { logout(); navigate('/', { replace: true }); }
      else setError('Unable to load your parcels. Please try again.');
    }).finally(() => setLoading(false));
  }, [logout, navigate]);
  const active = parcels.filter((parcel) => !['delivered', 'cancelled'].includes(parcel.status)).length;
  return <section className="page-wrap">
    <div className="welcome-row"><div><span className="kicker">YOUR DELIVERY DESK</span><h1>Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {customer?.name?.split(' ')[0] || 'there'}.</h1><p className="page-lede">A clear view of what’s moving and what needs your attention.</p></div><Link className="button button-primary" to="/book"><PackagePlus size={17} /> Book a parcel</Link></div>
    <div className="summary-grid">
      <article className="summary-card"><span className="summary-icon"><Box size={18} /></span><div><span className="eyebrow">TOTAL PARCELS</span><strong>{loading ? '—' : parcels.length}</strong><span className="summary-note">All your bookings</span></div></article>
      <article className="summary-card"><span className="summary-icon summary-icon-blue"><Truck size={18} /></span><div><span className="eyebrow">IN PROGRESS</span><strong>{loading ? '—' : active}</strong><span className="summary-note">Currently on the move</span></div></article>
      <article className="summary-card"><span className="summary-icon summary-icon-green"><PackageSearch size={18} /></span><div><span className="eyebrow">DELIVERED</span><strong>{loading ? '—' : parcels.filter((parcel) => parcel.status === 'delivered').length}</strong><span className="summary-note">Successfully completed</span></div></article>
    </div>
    <div className="section-heading"><div><span className="kicker">RECENT ACTIVITY</span><h2>Your latest parcels</h2></div><Link className="quiet-link" to="/my-parcels">View all <ArrowRight size={16} /></Link></div>
    {error && <div className="notice notice-error">{error}</div>}
    {loading ? <div className="loading-state"><span className="spinner spinner-dark" /> Loading your parcels…</div> : !parcels.length ? <div className="empty-state"><div className="empty-icon"><PackageSearch size={23} /></div><h3>Your parcel list is ready when you are</h3><p>Once you book your first delivery, its latest updates will show up here.</p><Link className="button button-secondary" to="/book">Make your first booking <ArrowUpRight size={16} /></Link></div> : <div className="parcel-grid">{parcels.slice(0, 3).map((parcel) => <ParcelCard key={parcel._id} trackingId={parcel.trackingId} destinationCity={parcel.destinationCity} weightKg={parcel.weightKg} serviceType={parcel.serviceType} status={parcel.status} charge={parcel.charge} origin={parcel.originHubId?.city} />)}</div>}
  </section>;
}
