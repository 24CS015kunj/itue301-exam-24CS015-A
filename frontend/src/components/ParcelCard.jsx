import { ArrowUpRight, MapPin, Scale, X } from 'lucide-react';

const statusLabels = {
  booked: 'Booked', 'in-transit': 'In transit', 'out-for-delivery': 'Out for delivery',
  delivered: 'Delivered', cancelled: 'Cancelled',
};

export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, origin, onCancel }) {
  return (
    <article className="parcel-card">
      <div className="parcel-card-top">
        <div><span className="eyebrow">TRACKING ID</span><div className="tracking-id">{trackingId}</div></div>
        <span className={`status-badge status-${status}`}>{statusLabels[status] || status}</span>
      </div>
      <div className="parcel-route">
        <div className="route-icon"><MapPin size={17} /></div>
        <div><span className="eyebrow">DESTINATION</span><strong>{destinationCity}</strong>{origin && <span className="route-origin">From {origin}</span>}</div>
        <ArrowUpRight className="route-arrow" size={18} />
      </div>
      <div className="parcel-details">
        <div><span className="eyebrow">WEIGHT</span><span className="detail-value"><Scale size={14} /> {Number(weightKg).toFixed(1)} kg</span></div>
        <div><span className="eyebrow">SERVICE</span><span className="detail-value">{serviceType === 'express' ? <><span className="express-tag">EXPRESS</span> Express</> : 'Standard'}</span></div>
        <div><span className="eyebrow">CHARGE</span><span className="detail-value">₹{charge}</span></div>
      </div>
      {status === 'booked' && onCancel && <button className="text-button cancel-button" onClick={() => onCancel(trackingId)}><X size={15} /> Cancel booking</button>}
    </article>
  );
}
