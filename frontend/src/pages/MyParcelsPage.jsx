import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, PackageSearch } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';

const filters = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];
const labels = { 'in-transit': 'In transit', 'out-for-delivery': 'Out for delivery' };

export default function MyParcelsPage() {
  const { logout } = useAuth(); const navigate = useNavigate();
  const [parcels, setParcels] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const [filter, setFilter] = useState('All');
  const handleUnauthorized = useCallback(() => { logout(); navigate('/', { replace: true }); }, [logout, navigate]);
  useEffect(() => {
    api.get('/api/v1/parcels/my').then(({ data }) => setParcels(data.parcels)).catch((err) => {
      if (err.response?.status === 401) handleUnauthorized();
      else setError('Unable to load your parcels. Please try again.');
    }).finally(() => setLoading(false));
  }, [handleUnauthorized]);
  const visibleParcels = useMemo(() => filter === 'All' ? parcels : parcels.filter((parcel) => parcel.status === filter), [filter, parcels]);
  const cancelParcel = async (trackingId) => {
    setError('');
    try { const { data } = await api.patch(`/api/v1/parcels/${encodeURIComponent(trackingId)}/cancel`); setParcels((current) => current.map((parcel) => parcel.trackingId === trackingId ? data.parcel : parcel)); }
    catch (err) { if (err.response?.status === 401) handleUnauthorized(); else setError(err.response?.data?.message || 'Unable to cancel this parcel. Please try again.'); }
  };
  return <section className="page-wrap"><div className="welcome-row page-title-row"><div><span className="kicker">YOUR SHIPMENTS</span><h1>My parcels</h1><p className="page-lede">Every booking, with its latest status in one place.</p></div><Link className="button button-primary" to="/book"><span className="plus-sign">+</span> Book a parcel</Link></div>
    <div className="filter-bar" aria-label="Filter parcels by status">{filters.map((status) => <button key={status} className={`filter-chip ${filter === status ? 'active' : ''}`} onClick={() => setFilter(status)}>{labels[status] || (status === 'All' ? 'All parcels' : status[0].toUpperCase() + status.slice(1))}{status === 'All' && <span className="filter-count">{parcels.length}</span>}</button>)}</div>
    {error && <div className="notice notice-error">{error}</div>}
    {loading ? <div className="loading-state"><span className="spinner spinner-dark" /> Loading your parcels…</div> : !visibleParcels.length ? <div className="empty-state"><div className="empty-icon"><PackageSearch size={23} /></div><h3>{parcels.length ? 'No parcels in this status' : 'No parcels yet'}</h3><p>{parcels.length ? 'Try a different filter to see more of your bookings.' : 'Your delivery history will appear here after your first booking.'}</p>{!parcels.length && <Link className="button button-secondary" to="/book">Book your first parcel <ArrowRight size={16} /></Link>}</div> : <div className="parcel-grid">{visibleParcels.map((parcel) => <ParcelCard key={parcel._id} trackingId={parcel.trackingId} destinationCity={parcel.destinationCity} weightKg={parcel.weightKg} serviceType={parcel.serviceType} status={parcel.status} charge={parcel.charge} origin={parcel.originHubId?.city} onCancel={cancelParcel} />)}</div>}
  </section>;
}
