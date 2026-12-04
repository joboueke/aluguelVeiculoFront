
import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router';
import { authApi, papelDoUsuario } from '../services/auth';
import type { PapelUsuario } from '../services/auth';
import type { UsuarioApi } from '../services/auth';

interface ProtectedRouteProps {
  allowedRoles: PapelUsuario[];
}

export default function ProtectedRoute({
  allowedRoles,
}: ProtectedRouteProps) {
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<PapelUsuario | null>(null);
  const [usuario, setUsuario] = useState<UsuarioApi | null>(null);

  useEffect(() => {
    let ativo = true;

    async function verificarAcesso() {
      try {
        if (!authApi.estaLogado()) {
          return;
        }

        const usuario = await authApi.eu();

        if (!usuario.usuario_ativo) {
          authApi.sair();
          return;
        }

        const papel = papelDoUsuario(usuario.usuario_papel);

        if (ativo) {
  setRole(papel);
  setUsuario(usuario);
}
      } catch {
        if (ativo) {
          authApi.sair();
          setRole(null);
          setUsuario(null);
        }
      } finally {
        if (ativo) {
          setLoading(false);
        }
      }
    }

    verificarAcesso();

    return () => {
      ativo = false;
    };
  }, []);

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#F8FAFC',
          color: '#64748B',
        }}
      >
        Verificando acesso...
      </div>
    );
  }

  if (!usuario || !role || !authApi.estaLogado()) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(role)) {
    return (
      <Navigate
        to={role === 'cliente' ? '/vehicles' : '/admin/dashboard'}
        replace
      />
    );
  }

  return <Outlet context={usuario} />;
}
