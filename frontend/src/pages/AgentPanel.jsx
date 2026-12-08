import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, ArrowRight, MapPin, PackageCheck, RefreshCw, Truck } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const nextStatus = { booked: 'in-transit', 'in-transit': 'out-for-delivery', 'out-for-delivery': 'delivered' };
const statusLabels = { booked: 'Booked', 'in-transit': 'In transit', 'out-for-delivery': 'Out for delivery', delivered: 'Delivered', cancelled: 'Cancelled' };

export default function AgentPanel() {
  const { logout } = useAuth(); const navigate = useNavigate();
  const [parcels, setParcels] = useState([]); const [hubs, setHubs] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const [workingId, setWorkingId] = useState('');
  const unauthorized = useCallback(() => { logout(); navigate('/', { replace: true }); }, [logout, navigate]);
  const loadData = useCallback(async () => {
    setLoading(true); setError('');
    try { const [parcelResult, hubResult] = await Promise.all([api.get('/api/v1/parcels'), api.get('/api/v1/hubs')]); setParcels(parcelResult.data.parcels); setHubs(hubResult.data.hubs); }
    catch (err) { if (err.response?.status === 401) unauthorized(); else setError(err.response?.data?.message || 'Unable to load operations data. Please try again.'); }
    finally { setLoading(false); }
  }, [unauthorized]);
  useEffect(() => { loadData(); }, [loadData]);
  const advanceParcel = async (parcel) => {
    setWorkingId(parcel._id); setError('');
    try { const { data } = await api.patch(`/api/v1/parcels/${parcel._id}/status`, { status: nextStatus[parcel.status] }); setParcels((current) => current.map((item) => item._id === parcel._id ? data.parcel : item)); }
    catch (err) { if (err.response?.status === 401) unauthorized(); else setError(err.response?.data?.message || 'Unable to update parcel status.'); }
    finally { setWorkingId(''); }
  };
  const toggleHub = async (hub) => {
    setWorkingId(hub._id); setError('');
    try { const { data } = await api.patch(`/api/v1/hubs/${hub._id}`, { isOperational: !hub.isOperational }); setHubs((current) => current.map((item) => item._id === hub._id ? data.hub : item)); }
    catch (err) { if (err.response?.status === 401) unauthorized(); else setError(err.response?.data?.message || 'Unable to update hub status.'); }
    finally { setWorkingId(''); }
  };
  const openParcels = parcels.filter((parcel) => !['delivered', 'cancelled'].includes(parcel.status)).length;
  return <section className="page-wrap"><div className="welcome-row"><div><span className="kicker">OPERATIONS WORKSPACE</span><h1>Keep things moving.</h1><p className="page-lede">Manage parcel progress and hub availability from one place.</p></div><button className="button button-secondary" onClick={loadData} disabled={loading}><RefreshCw size={16} className={loading ? 'rotate-icon' : ''} /> Refresh</button></div>
    <div className="summary-grid agent-summary"><article className="summary-card"><span className="summary-icon"><Activity size={18} /></span><div><span className="eyebrow">ACTIVE PARCELS</span><strong>{loading ? '—' : openParcels}</strong><span className="summary-note">Awaiting delivery</span></div></article><article className="summary-card"><span className="summary-icon summary-icon-blue"><Truck size={18} /></span><div><span className="eyebrow">ALL SHIPMENTS</span><strong>{loading ? '—' : parcels.length}</strong><span className="summary-note">In the system</span></div></article><article className="summary-card"><span className="summary-icon summary-icon-green"><MapPin size={18} /></span><div><span className="eyebrow">OPERATIONAL HUBS</span><strong>{loading ? '—' : hubs.filter((hub) => hub.isOperational).length}<span className="total-muted"> / {hubs.length}</span></strong><span className="summary-note">Ready for new bookings</span></div></article></div>
    {error && <div className="notice notice-error">{error}</div>}
    <div className="section-heading agent-section-heading"><div><span className="kicker">SHIPMENT QUEUE</span><h2>Parcel status</h2></div><span className="queue-count">{parcels.length} total</span></div>
    {loading ? <div className="loading-state"><span className="spinner spinner-dark" /> Loading operations…</div> : !parcels.length ? <div className="empty-state compact-empty"><div className="empty-icon"><PackageCheck size={22} /></div><h3>No parcels to manage</h3><p>New customer bookings will appear here.</p></div> : <div className="table-panel"><div className="ops-table-wrap"><table className="ops-table"><thead><tr><th>Tracking</th><th>Destination</th><th>Customer</th><th>Service</th><th>Status</th><th>Next step</th></tr></thead><tbody>{parcels.map((parcel) => <tr key={parcel._id}><td><strong className="table-tracking">{parcel.trackingId}</strong><span className="table-sub">{new Date(parcel.createdAt).toLocaleDateString()}</span></td><td>{parcel.destinationCity}<span className="table-sub">From {parcel.originHubId?.city || '—'}</span></td><td>{parcel.customerId?.name || 'Customer'}<span className="table-sub">{parcel.customerId?.email || ''}</span></td><td>{parcel.serviceType === 'express' ? <span className="express-tag">EXPRESS</span> : 'Standard'}</td><td><span className={`status-badge status-${parcel.status}`}>{statusLabels[parcel.status]}</span></td><td>{nextStatus[parcel.status] ? <button className="advance-button" disabled={workingId === parcel._id} onClick={() => advanceParcel(parcel)}>{workingId === parcel._id ? 'Saving…' : <>Mark {statusLabels[nextStatus[parcel.status]]} <ArrowRight size={14} /></>}</button> : <span className="table-sub">—</span>}</td></tr>)}</tbody></table></div></div>}
    <div className="section-heading hubs-heading"><div><span className="kicker">NETWORK</span><h2>Hub availability</h2></div></div>
    {loading ? <div className="loading-state small-loading"><span className="spinner spinner-dark" /> Loading hubs…</div> : <div className="hub-grid">{hubs.map((hub) => <article className="hub-card" key={hub._id}><span className="hub-icon"><MapPin size={17} /></span><div className="hub-copy"><strong>{hub.name}</strong><span>{hub.city} · {hub.pincode}</span></div><div className="hub-action"><span className={`hub-state ${hub.isOperational ? 'hub-open' : 'hub-closed'}`}><i />{hub.isOperational ? 'Operational' : 'Paused'}</span><button className="hub-toggle" disabled={workingId === hub._id} onClick={() => toggleHub(hub)}>{workingId === hub._id ? 'Saving…' : hub.isOperational ? 'Pause hub' : 'Activate hub'}</button></div></article>)}</div>}
  </section>;
}
