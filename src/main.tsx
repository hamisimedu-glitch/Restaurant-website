import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import AdminDashboard from './AdminDashboard.tsx';
import './index.css';
import './hero-cup.css';
import './menu-interactions.css';
import './admin.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {window.location.pathname.replace(/\/+$/, '') === '/admin' ? <AdminDashboard /> : <App />}
  </StrictMode>
);
