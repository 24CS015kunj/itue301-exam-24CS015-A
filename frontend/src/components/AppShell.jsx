import { Outlet } from 'react-router-dom';
import NavBar from './NavBar';

export default function AppShell() {
  return <><NavBar /><main className="app-main"><Outlet /></main><footer className="site-footer"><span>© {new Date().getFullYear()} SwiftParcel</span><span>Every delivery, accounted for.</span></footer></>;
}
