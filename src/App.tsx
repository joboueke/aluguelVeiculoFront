
import { createBrowserRouter, RouterProvider, Navigate, Link } from 'react-router';

import ProtectedRoute from './components/ProtectedRoute';

import CustomerLayout from './layouts/CustomerLayout';
import AdminLayout from './layouts/AdminLayout';

import Login from './pages/Login';
import Register from './pages/Register';
import Catalog from './pages/customer/Catalog';
import VehicleDetails from './pages/customer/VehicleDetails';
import Profile from './pages/customer/Profile';
import Dashboard from './pages/admin/Dashboard';
import Vehicles from './pages/admin/Vehicles';
import Reservations from './pages/admin/Reservations';
import Billing from './pages/admin/Billing';
import MaintenancePage from './pages/admin/Maintenance';

const router = createBrowserRouter([
  // Rotas públicas
  { path: '/login', Component: Login },
  { path: '/register', Component: Register },
  { path: '/', element: <Navigate to="/login" replace /> },

  // Rotas exclusivas de clientes
  {
    element: <ProtectedRoute allowedRoles={['cliente']} />,
    children: [
      {
        path: '/',
        Component: CustomerLayout,
        children: [
          { path: 'vehicles', Component: Catalog },
          { path: 'vehicles/:id', Component: VehicleDetails },
          
{
  path: 'new-reservation',
  element: (
    <div style={{ padding: '48px 24px', maxWidth: 820, margin: '0 auto' }}>
      <h1 style={{ fontSize: 26, fontWeight: 800, color: '#1F2937', marginBottom: 16 }}>
        Nova Reserva
      </h1>

      <div className="card" style={{ padding: 32, textAlign: 'center' }}>
        <div style={{ fontSize: 40, marginBottom: 16 }}>
          🚧
        </div>

        <h2 style={{ fontSize: 20, fontWeight: 700, color: '#1F2937', marginBottom: 12 }}>
          Reservas temporariamente indisponíveis
        </h2>

        <p style={{ fontSize: 14, color: '#64748B', lineHeight: 1.7 }}>
          A criação de reservas está temporariamente indisponível.
          Você ainda pode consultar os veículos do nosso catálogo.
        </p>

        <Link
          to="/vehicles"
          className="btn-primary"
          style={{ display: 'inline-flex', marginTop: 24, textDecoration: 'none' }}
        >
          Voltar ao catálogo
        </Link>
      </div>
    </div>
  ),
},

          
{
  path: 'my-reservations',
  element: (
    <div style={{ padding: '48px 24px', maxWidth: 1000, margin: '0 auto' }}>
      <h1 style={{ fontSize: 28, fontWeight: 800, color: '#1F2937', marginBottom: 8 }}>
        Minhas Reservas
      </h1>

      <p style={{ fontSize: 14, color: '#64748B', marginBottom: 32 }}>
        Acompanhe e gerencie suas reservas de veículos
      </p>

      <div className="card" style={{ padding: 32, textAlign: 'center' }}>
        <div style={{ fontSize: 40, marginBottom: 16 }}>
          📋
        </div>

        <h2 style={{ fontSize: 20, fontWeight: 700, color: '#1F2937', marginBottom: 12 }}>
          Consulta temporariamente indisponível
        </h2>

        <p style={{ fontSize: 14, color: '#64748B', lineHeight: 1.7 }}>
          A consulta e o gerenciamento de reservas estão temporariamente indisponíveis.
        </p>

        <Link
          to="/vehicles"
          className="btn-primary"
          style={{ display: 'inline-flex', marginTop: 24, textDecoration: 'none' }}
        >
          Voltar ao catálogo
        </Link>
      </div>
    </div>
  ),
},

          
{
  path: 'my-billings',
  element: (
    <div style={{ padding: '48px 24px', maxWidth: 860, margin: '0 auto' }}>
      <h1 style={{ fontSize: 28, fontWeight: 800, color: '#1F2937', marginBottom: 8 }}>
        Minhas Cobranças
      </h1>

      <p style={{ fontSize: 14, color: '#64748B', marginBottom: 32 }}>
        Histórico financeiro das suas locações
      </p>

      <div className="card" style={{ padding: 32, textAlign: 'center' }}>
        <div style={{ fontSize: 40, marginBottom: 16 }}>
          💰
        </div>

        <h2 style={{ fontSize: 20, fontWeight: 700, color: '#1F2937', marginBottom: 12 }}>
          Cobranças temporariamente indisponíveis
        </h2>

        <p style={{ fontSize: 14, color: '#64748B', lineHeight: 1.7 }}>
          A consulta ao histórico financeiro está temporariamente indisponível.
        </p>

        <Link
          to="/vehicles"
          className="btn-primary"
          style={{ display: 'inline-flex', marginTop: 24, textDecoration: 'none' }}
        >
          Voltar ao catálogo
        </Link>
      </div>
    </div>
  ),
},

          { path: 'profile', Component: Profile },
        ],
      },
    ],
  },

  // Rotas de administradores e funcionários
  {
    element: <ProtectedRoute allowedRoles={['admin', 'funcionario']} />,
    children: [
      {
        path: '/admin',
        Component: AdminLayout,
        children: [
          { index: true, element: <Navigate to="/admin/dashboard" replace /> },
          { path: 'dashboard', Component: Dashboard },
          { path: 'vehicles', Component: Vehicles },
          { path: 'reservations', Component: Reservations },
          { path: 'billing', Component: Billing },
          { path: 'maintenance', Component: MaintenancePage },
        ],
      },
    ],
  },

  // Rotas inexistentes
  { path: '*', element: <Navigate to="/login" replace /> },

], {
  basename: import.meta.env.BASE_URL,
});

export default function App() {
  return <RouterProvider router={router} />;
}
