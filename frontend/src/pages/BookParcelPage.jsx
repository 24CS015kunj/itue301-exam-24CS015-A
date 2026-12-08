import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Clock3, MapPin, PackageCheck, Scale, ShieldCheck } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function BookParcelPage() {
  const { logout } = useAuth(); const navigate = useNavigate();
  const [hubs, setHubs] = useState([]); const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState(''); const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard'); const [loadingHubs, setLoadingHubs] = useState(true);
  const [submitting, setSubmitting] = useState(false); const [error, setError] = useState(''); const [confirmation, setConfirmation] = useState(null);
  useEffect(() => {
    api.get('/api/v1/hubs').then(({ data }) => {
      const operationalHubs = data.hubs.filter((hub) => hub.isOperational);
      setHubs(operationalHubs); if (operationalHubs.length) setOriginHubId(operationalHubs[0]._id);
    }).catch((err) => {
      if (err.response?.status === 401) { logout(); navigate('/', { replace: true }); }
      else setError('Unable to load origin hubs. Please try again.');
    }).finally(() => setLoadingHubs(false));
  }, [logout, navigate]);
  const estimatedCharge = useMemo(() => {
    const weight = Number(weightKg);
    if (!weightKg || !Number.isFinite(weight) || weight < 0.1 || weight > 30) return null;
    return Math.round((50 + 20 * weight) * (serviceType === 'express' ? 1.5 : 1));
  }, [weightKg, serviceType]);
  const submit = async (event) => {
    event.preventDefault(); setError(''); setSubmitting(true);
    try {
      const { data } = await api.post('/api/v1/parcels', { originHubId, destinationCity: destinationCity.trim(), weightKg: Number(weightKg), serviceType });
      setConfirmation(data.parcel);
    } catch (err) {
      if (err.response?.status === 401) { logout(); navigate('/', { replace: true }); }
      else setError(err.response?.data?.message || 'We could not book this parcel. Please check the details and try again.');
    } finally { setSubmitting(false); }
  };

  if (confirmation) return <section className="page-wrap narrow-page"><Link className="back-link" to="/dashboard"><ArrowLeft size={16} /> Back to overview</Link><div className="confirmation-card"><div className="confirmation-check"><Check size={25} /></div><span className="kicker">BOOKING CONFIRMED</span><h1>Your parcel is in good hands.</h1><p>We’ve created your booking. Keep this tracking ID to follow its journey.</p><div className="tracking-panel"><span className="eyebrow">TRACKING ID</span><strong>{confirmation.trackingId}</strong><span className="confirmation-destination">To {confirmation.destinationCity}</span></div><div className="confirmation-actions"><Link className="button button-primary" to="/my-parcels">View my parcels <ArrowRight size={16} /></Link><button className="button button-secondary" onClick={() => { setConfirmation(null); setDestinationCity(''); setWeightKg(''); }}>Book another</button></div></div></section>;

  return <section className="page-wrap narrow-page">
    <Link className="back-link" to="/dashboard"><ArrowLeft size={16} /> Back to overview</Link>
    <div className="form-page-heading"><span className="kicker">NEW SHIPMENT</span><h1>Book a parcel</h1><p className="page-lede">Share a few details and we’ll take it from here.</p></div>
    <div className="booking-layout"><form className="booking-form panel" onSubmit={submit}>
      <div className="form-section-title"><span className="step-number">01</span><div><h2>Delivery details</h2><p>Where should this parcel go?</p></div></div>
      <label>Origin hub<select value={originHubId} onChange={(e) => setOriginHubId(e.target.value)} disabled={loadingHubs || !hubs.length} required><option value="">{loadingHubs ? 'Loading hubs…' : hubs.length ? 'Select a hub' : 'No operational hubs available'}</option>{hubs.map((hub) => <option key={hub._id} value={hub._id}>{hub.name} · {hub.city}</option>)}</select></label>
      <label>Destination city<input value={destinationCity} onChange={(e) => setDestinationCity(e.target.value)} placeholder="e.g. Mumbai" required minLength={2} /></label>
      <div className="form-divider" />
      <div className="form-section-title"><span className="step-number">02</span><div><h2>Parcel details</h2><p>Tell us what you’re sending.</p></div></div>
      <label>Weight <span className="unit-label">in kilograms</span><input type="number" min="0.1" max="30" step="0.1" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} placeholder="0.0" required /></label>
      <fieldset className="service-options"><legend>Delivery speed</legend><label className={`service-option ${serviceType === 'standard' ? 'selected' : ''}`}><input type="radio" name="service" value="standard" checked={serviceType === 'standard'} onChange={(e) => setServiceType(e.target.value)} /><span className="service-radio" /><span className="service-copy"><strong>Standard</strong><small>Reliable delivery</small></span><span className="service-icon"><Scale size={17} /></span></label><label className={`service-option ${serviceType === 'express' ? 'selected' : ''}`}><input type="radio" name="service" value="express" checked={serviceType === 'express'} onChange={(e) => setServiceType(e.target.value)} /><span className="service-radio" /><span className="service-copy"><strong>Express <span className="express-tag">FASTER</span></strong><small>Priority handling</small></span><span className="service-icon"><Clock3 size={17} /></span></label></fieldset>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button button-primary button-wide" disabled={submitting || loadingHubs || !hubs.length || estimatedCharge === null}>{submitting ? <><span className="spinner" /> Confirming booking…</> : <>Confirm booking <ArrowRight size={17} /></>}</button>
      <p className="secure-note"><ShieldCheck size={15} /> Your price is calculated securely at booking.</p>
    </form><aside className="price-card"><span className="price-icon"><PackageCheck size={19} /></span><span className="eyebrow">ESTIMATED CHARGE</span><div className="price-amount">{estimatedCharge === null ? <span className="price-placeholder">₹—</span> : <>₹{estimatedCharge}<small> INR</small></>}</div><p>Includes pickup from your selected hub and delivery to the destination city.</p><div className="price-rule" /><div className="price-formula"><span>Base charge</span><span>₹50</span><span>Per kg</span><span>₹20</span><span>Express</span><span>× 1.5</span></div><div className="price-footnote"><MapPin size={14} /> Only operational hubs can be selected.</div></aside></div>
  </section>;
}
