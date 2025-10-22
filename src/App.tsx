import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import Layout from './components/Layout';
import { useSearchParams } from 'react-router-dom';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Dashboard from './pages/Dashboard';
import InfiinteazaFirma from './pages/InfiinteazaFirma';
import Cereri from './pages/Cereri';
import Firme from './pages/Firme';
import Profil from './pages/Profil';
import Documente from './pages/Documente';
import DocumenteClienti from './pages/DocumenteClienti';
import NotFound from './pages/NotFound';
import { Toaster } from 'sonner';

function App() {
  const { user, userRole, loading: authLoading } = useAuth();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const pathname = location.pathname;
    let title = 'Waybill - Platformă Înființare Firme';

    if (pathname.includes('/dashboard')) {
      title = 'Acasă | Waybill';
    } else if (pathname.includes('/login')) {
      title = 'Autentificare | Waybill';
    } else if (pathname.includes('/register')) {
      title = 'Înregistrare | Waybill';
    } else if (pathname.includes('/infiinteaza')) {
      title = 'Înființează Firmă | Waybill';
    } else if (pathname.includes('/cereri')) {
      title = 'Cererile Mele | Waybill';
    } else if (pathname.includes('/firme')) {
      title = 'Firmele Mele | Waybill';
    } else if (pathname.includes('/contabil')) {
      title = 'Contabilul Meu | Waybill';
    } else if (pathname.includes('/admin/documente-clienti')) {
      title = 'Documente Clienți | Waybill';
    } else if (pathname.includes('/documente')) {
      title = 'Documente | Waybill';
    } else if (pathname.includes('/profil')) {
      title = 'Profil | Waybill';
    }

    document.title = title;
  }, [location]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  const RequireAuth = ({ children }: { children: JSX.Element }) => {
    if (!user) {
      return <Navigate to="/login" state={{ from: location }} replace />;
    }
    return children;
  };

  return (
    <>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={!user ? <Navigate to="/login" replace /> : <Navigate to="/dashboard" replace />} />
        <Route path="/login" element={!user ? <Login /> : <Navigate to="/dashboard" replace />} />
        <Route path="/register" element={!user ? <Register /> : <Navigate to="/dashboard" replace />} />

        <Route path="/dashboard" element={<RequireAuth><Layout /></RequireAuth>}>
          <Route index element={<Dashboard />} />
        </Route>

        <Route path="/infiinteaza" element={<RequireAuth><Layout /></RequireAuth>}>
          <Route index element={<InfiinteazaFirma />} />
          <Route path=":id" element={<InfiinteazaFirma />} />
        </Route>

        <Route path="/cereri" element={<RequireAuth><Layout /></RequireAuth>}>
          <Route index element={<Cereri />} />
        </Route>

        <Route path="/firme" element={<RequireAuth><Layout /></RequireAuth>}>
          <Route index element={<Firme />} />
        </Route>

        <Route path="/contabil" element={<RequireAuth><Layout /></RequireAuth>}>
          <Route index element={<div className="p-8"><h1 className="text-2xl font-bold text-gray-100">Contabilul Meu - În curând</h1></div>} />
        </Route>

        <Route path="/documente" element={<RequireAuth><Layout /></RequireAuth>}>
          <Route index element={<Documente />} />
        </Route>

        <Route path="/admin/documente-clienti" element={<RequireAuth><Layout /></RequireAuth>}>
          <Route index element={<DocumenteClienti />} />
        </Route>

        <Route path="/profil" element={<RequireAuth><Layout /></RequireAuth>}>
          <Route index element={<Profil />} />
        </Route>

        {/* 404 route */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default App;