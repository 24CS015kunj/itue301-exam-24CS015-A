import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AppShell from './components/AppShell';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';
import AccessDeniedPage from './pages/AccessDeniedPage';

const AgentPanel = lazy(() => import('./pages/AgentPanel'));

function HomeRedirect() {
  const { token, role } = useAuth();
  return <Navigate to={token ? (role === 'agent' ? '/agent' : role === 'customer' ? '/dashboard' : '/access-denied') : '/'} replace />;
}

function AppRoutes() {
  return <Suspense fallback={<div className="route-loading"><span className="spinner spinner-dark" /> Loading agent tools...</div>}>
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/access-denied" element={<AccessDeniedPage />} />
      <Route element={<ProtectedRoute roles={['customer']} />}>
        <Route element={<AppShell />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/book" element={<BookParcelPage />} />
          <Route path="/my-parcels" element={<MyParcelsPage />} />
        </Route>
      </Route>
      <Route element={<ProtectedRoute roles={['agent']} />}>
        <Route element={<AppShell />}><Route path="/agent" element={<AgentPanel />} /></Route>
      </Route>
      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  </Suspense>;
}

export default function App() {
  return <AuthProvider><BrowserRouter><AppRoutes /></BrowserRouter></AuthProvider>;
}
