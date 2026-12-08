import { NavLink, useNavigate } from 'react-router-dom';
import { Box, LogOut, PackagePlus, UserRound, LayoutDashboard, ListChecks, Settings2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, role, logout } = useAuth();
  const navigate = useNavigate();
  const signOut = () => { logout(); navigate('/', { replace: true }); };
  return (
    <header className="topbar">
      <NavLink className="brand" to={role === 'agent' || role === 'admin' ? '/agent' : '/dashboard'}>
        <span className="brand-mark"><Box size={19} strokeWidth={2.2} /></span>
        <span>swiftparcel<span className="brand-period">.</span></span>
      </NavLink>
      <nav className="main-nav" aria-label="Main navigation">
        {role === 'customer' && <>
          <NavLink to="/dashboard"><LayoutDashboard size={16} /> Overview</NavLink>
          <NavLink to="/book"><PackagePlus size={16} /> Book a parcel</NavLink>
          <NavLink to="/my-parcels"><ListChecks size={16} /> My parcels</NavLink>
        </>}
        {(role === 'agent' || role === 'admin') && <NavLink to="/agent"><Settings2 size={16} /> Operations</NavLink>}
      </nav>
      <div className="topbar-user">
        <span className="avatar"><UserRound size={16} /></span>
        <span className="user-name">{customer?.name || 'Account'}</span>
        <button className="icon-button logout-button" onClick={signOut} aria-label="Log out" title="Log out"><LogOut size={17} /></button>
      </div>
    </header>
  );
}
