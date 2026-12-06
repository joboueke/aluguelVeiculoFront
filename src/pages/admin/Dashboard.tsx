import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';

import {
  veiculosApi,
  type VeiculoApi,
} from '../../services/veiculos';

import {
  reservasApi,
  type ReservaApi,
} from '../../services/reservas';

import {
  cobrancasApi,
  type CobrancaApi,
} from '../../services/cobrancas';

import {
  manutencaoApi,
  type ManutencaoApi,
} from '../../services/manutencao';

import {
  statusDaReserva,
  statusDaCobranca,
} from '../../services/status';

import {
  ReservationBadge,
  BillingBadge,
} from '../../components/Badge';


const fmtCurrency = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

interface RecentActivity {
  id: string;
  label: string;
  detail: string;
  type: 'reservation' | 'maintenance' | 'billing';
  status: number;
  updatedAt: string;
}
const fmtDate = (date: string) => {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return 'Data não informada';
  }

  return parsed.toLocaleString('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'America/Sao_Paulo',
  });
};

const activityIcons: Record<string, React.ReactNode> = {
  reservation: <svg width="16" height="16" fill="none" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2"/><path d="M16 2v4M8 2v4M3 10h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>,
  maintenance: <svg width="16" height="16" fill="none" viewBox="0 0 24 24"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  billing: <svg width="16" height="16" fill="none" viewBox="0 0 24 24"><path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2z" stroke="currentColor" strokeWidth="2"/><path d="M12 6v2m0 8v2M9 12h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>,
};

const activityColors: Record<string, string> = {
  reservation: '#EDE9FE',
  maintenance: '#FEF3C7',
  billing: '#DCFCE7',
};
const activityIconColors: Record<string, string> = {
  reservation: '#6D28D9',
  maintenance: '#B45309',
  billing: '#15803D',
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState<VeiculoApi[]>([]);
const [reservations, setReservations] = useState<ReservaApi[]>([]);
const [billings, setBillings] = useState<CobrancaApi[]>([]);
const [maintenances, setMaintenances] = useState<ManutencaoApi[]>([]);

const [loading, setLoading] = useState(true);

const [errors, setErrors] = useState({
  frota: false,
  reservas: false,
  cobrancas: false,
  manutencao: false,
});
async function carregarDados() {
  setLoading(true);

  try {
    const [frota, reservas, cobrancas, manutencao] =
      await Promise.allSettled([
  veiculosApi.listar(),
  reservasApi.listar(),
  cobrancasApi.listar(),
  manutencaoApi.listar(),
]);

    setVehicles(
      frota.status === 'fulfilled' &&
      Array.isArray(frota.value)
        ? frota.value
        : [],
    );

    setReservations(
      reservas.status === 'fulfilled' &&
      Array.isArray(reservas.value)
        ? reservas.value
        : [],
    );

    setBillings(
      cobrancas.status === 'fulfilled' &&
      Array.isArray(cobrancas.value)
        ? cobrancas.value
        : [],
    );

    setMaintenances(
      manutencao.status === 'fulfilled' &&
      Array.isArray(manutencao.value)
        ? manutencao.value
        : [],
    );

    setErrors({
      frota:
        frota.status === 'rejected' ||
        !Array.isArray(frota.value),

      reservas:
        reservas.status === 'rejected' ||
        !Array.isArray(reservas.value),

      cobrancas:
        cobrancas.status === 'rejected' ||
        !Array.isArray(cobrancas.value),

      manutencao:
        manutencao.status === 'rejected' ||
        !Array.isArray(manutencao.value),
    });
  } finally {
    setLoading(false);
  }
}

useEffect(() => {
  void carregarDados();
}, []);

function renderActivityStatus(activity: RecentActivity) {
  try {
    if (activity.type === 'reservation') {
      return (
        <ReservationBadge
          status={statusDaReserva(activity.status)}
        />
      );
    }

    if (activity.type === 'billing') {
      return (
        <BillingBadge
          status={statusDaCobranca(activity.status)}
        />
      );
    }
  } catch {
    // Códigos desconhecidos serão exibidos abaixo.
  }

  const cancelled =
    activity.type === 'maintenance' &&
    activity.status === 5;

  return (
    <span
      style={{
        display: 'inline-block',
        padding: '4px 10px',
        borderRadius: 20,
        fontSize: 12,
        fontWeight: 600,
        background: cancelled ? '#FEE2E2' : '#F1F5F9',
        color: cancelled ? '#DC2626' : '#64748B',
      }}
    >
      {cancelled ? 'Cancelada' : `Código ${activity.status}`}
    </span>
  );
}
const recentActivities: RecentActivity[] = [
  ...reservations.map(
    (r): RecentActivity => ({
      id: `R-${r.reserva_id}`,
      label: 'Registro de reserva',
      detail: `Usuário #${r.usuario_id} · Veículo #${r.reserva_veiculo_id}`,
      type: 'reservation',
      status: r.reserva_status,
      updatedAt: r.reserva_atualizada,
    }),
  ),

  ...billings.map(
    (b): RecentActivity => ({
      id: `C-${b.cobranca_id}`,
      label: 'Registro de cobrança',
      detail: `Reserva #${b.reserva_id} · ${
        Number.isFinite(Number(b.cobranca_valor_total))
          ? fmtCurrency(Number(b.cobranca_valor_total))
          : 'Valor indisponível'
      }`,
      type: 'billing',
      status: b.cobranca_status,
      updatedAt: b.cobranca_atualizado,
    }),
  ),

  ...maintenances.map(
    (m): RecentActivity => {
      const vehicle = vehicles.find(
        v => String(v.veiculo_id) === String(m.veiculoId),
      );

      const vehicleName = vehicle
        ? `${vehicle.veiculo_marca} ${vehicle.veiculo_modelo} · ${vehicle.veiculo_placa}`
        : `Veículo #${m.veiculoId}`;

      return {
        id: `M-${m.manutencao_id}`,
        label: 'Registro de manutenção',
        detail: vehicleName,
        type: 'maintenance',
        status: m.manutencao_status,
        updatedAt: m.manutencao_atualizado,
      };
    },
  ),
]
  .filter(
    activity =>
      Number.isFinite(new Date(activity.updatedAt).getTime()),
  )
  .sort(
    (a, b) =>
      new Date(b.updatedAt).getTime() -
      new Date(a.updatedAt).getTime(),
  )
  .slice(0, 6);
const pendingBillings = billings.filter(
  b => b.cobranca_status === 0,
);

const pendingValues = pendingBillings.map(
  b => Number(b.cobranca_valor_total),
);

const pendingTotal = pendingValues.every(
  value => Number.isFinite(value),
)
  ? pendingValues.reduce(
      (sum, value) => sum + Math.round(value * 100),
      0,
    ) / 100
  : null;

  const activeVehicles = vehicles.filter(
  v => v.veiculo_status === 1,
).length;

const pendingReservations = reservations.filter(
  r => r.reserva_status === 1,
).length;

const cancelledMaintenances = maintenances.filter(
  m => m.manutencao_status === 5,
).length;
  const kpis = [
  {
    label: 'Frota',
    value: loading
      ? '...'
      : errors.frota
        ? '—'
        : vehicles.length,

    sub: loading
      ? 'Carregando veículos...'
      : errors.frota
        ? 'Dados indisponíveis'
        : `${activeVehicles} ${activeVehicles === 1 ? 'veículo ativo' : 'veículos ativos'}`,

    icon: '🚗',
    iconBg: '#E0F2FE',
    color: '#0369A1',
    action: () => navigate('/admin/vehicles'),
  },
  {
    label: 'Reservas',
    value: loading
      ? '...'
      : errors.reservas
        ? '—'
        : reservations.length,

    sub: loading
      ? 'Carregando reservas...'
      : errors.reservas
        ? 'Dados indisponíveis'
        : `${pendingReservations} ${pendingReservations === 1 ? 'reserva pendente' : 'reservas pendentes'}`,

    icon: '📋',
    iconBg: '#EDE9FE',
    color: '#6D28D9',
    action: () => navigate('/admin/reservations'),
  },
  {
    label: 'Cobranças pendentes',
    value: loading
      ? '...'
      : errors.cobrancas
        ? '—'
        : pendingBillings.length,

    sub: loading
      ? 'Carregando cobranças...'
      : errors.cobrancas
        ? 'Dados indisponíveis'
        : pendingTotal === null
          ? 'Valor total indisponível'
          : `${fmtCurrency(pendingTotal)} em cobranças pendentes`,

    icon: '💰',
    iconBg: '#FEF3C7',
    color: '#B45309',
    action: () => navigate('/admin/billing'),
  },
  {
    label: 'Manutenções',
    value: loading
      ? '...'
      : errors.manutencao
        ? '—'
        : maintenances.length,

    sub: loading
      ? 'Carregando manutenções...'
      : errors.manutencao
        ? 'Dados indisponíveis'
        : `${cancelledMaintenances} ${cancelledMaintenances === 1 ? 'cancelada' : 'canceladas'}`,

    icon: '🔧',
    iconBg: '#FEE2E2',
    color: '#DC2626',
    action: () => navigate('/admin/maintenance'),
  },
];

  return (
    <div style={{ padding: '36px 36px 64px' }}>
      {/* Header */}
      {/* Header */}
<div
  style={{
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 36,
  }}
>
  <div>
    <h1
      style={{
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        fontSize: 26,
        fontWeight: 800,
        color: '#1F2937',
        marginBottom: 4,
      }}
    >
      Dashboard
    </h1>

    <p style={{ fontSize: 14, color: '#64748B' }}>
      Visão geral da operação da locadora
    </p>
  </div>

  <button
    type="button"
    onClick={() => void carregarDados()}
    disabled={loading}
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      padding: '10px 16px',
      border: '1px solid #E2E8F0',
      borderRadius: 8,
      background: '#FFFFFF',
      color: '#475569',
      fontSize: 13,
      fontWeight: 600,
      cursor: loading ? 'not-allowed' : 'pointer',
      opacity: loading ? 0.6 : 1,
    }}
  >
    <svg
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 24 24"
    >
      <path
        d="M20 11a8 8 0 1 0-2 6M20 4v7h-7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>

    {loading ? 'Atualizando...' : 'Atualizar'}
  </button>
</div>

      {/* KPI cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginBottom: 36 }} className="kpi-grid">
        {kpis.map(kpi => (
          <div
            key={kpi.label}
            className="stat-card"
            onClick={kpi.action}
            style={{ cursor: 'pointer', transition: 'box-shadow 0.2s, transform 0.2s' }}
            onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = '0 6px 20px rgba(0,0,0,0.10)'; (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-1px)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = ''; (e.currentTarget as HTMLDivElement).style.transform = ''; }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 18 }}>
              <div style={{ width: 46, height: 46, borderRadius: 12, background: kpi.iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>{kpi.icon}</div>
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" style={{ color: '#CBD5E1', marginTop: 4 }}><path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
            <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 38, fontWeight: 800, color: kpi.color, lineHeight: 1, marginBottom: 6 }}>{kpi.value}</div>
            <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 14, fontWeight: 700, color: '#1F2937', marginBottom: 3 }}>{kpi.label}</div>
            <div style={{ fontSize: 12, color: '#94A3B8' }}>{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* Atividades recentes */}
      {/* Registros recentes */}
<div className="card" style={{ padding: 28 }}>
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 24,
      gap: 12,
      flexWrap: 'wrap',
    }}
  >
    <div>
      <h2
        style={{
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontSize: 17,
          fontWeight: 700,
          color: '#1F2937',
          marginBottom: 2,
        }}
      >
        Registros recentes
      </h2>

      <p style={{ fontSize: 13, color: '#94A3B8' }}>
        Últimos registros atualizados nos microserviços
      </p>
    </div>

    <span
      style={{
        fontSize: 12,
        color: '#64748B',
        background: '#F1F5F9',
        padding: '4px 10px',
        borderRadius: 20,
        fontWeight: 600,
      }}
    >
      Últimos 6 registros
    </span>
  </div>

  {!loading &&
    (errors.reservas ||
      errors.cobrancas ||
      errors.manutencao) && (
      <div
        role="alert"
        style={{
          padding: 12,
          marginBottom: 16,
          background: '#FEF3C7',
          color: '#92400E',
          borderRadius: 8,
          fontSize: 13,
        }}
      >
        Alguns microserviços estão indisponíveis.
        A lista pode estar incompleta.
      </div>
    )}

  {loading ? (
    <div
      style={{
        padding: 32,
        textAlign: 'center',
        color: '#64748B',
        fontSize: 14,
      }}
    >
      Carregando registros recentes...
    </div>
  ) : recentActivities.length === 0 ? (
    <div
      style={{
        padding: 32,
        textAlign: 'center',
        color: '#64748B',
        fontSize: 14,
      }}
    >
      Nenhum registro recente disponível.
    </div>
  ) : (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 0,
      }}
    >
      {recentActivities.map((act, i) => (
        <div
          key={act.id}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            padding: '14px 0',
            borderBottom:
              i < recentActivities.length - 1
                ? '1px solid #F1F5F9'
                : 'none',
            flexWrap: 'wrap',
          }}
        >
          {/* Ícone */}
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              background: activityColors[act.type],
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              color: activityIconColors[act.type],
            }}
          >
            {activityIcons[act.type]}
          </div>

          {/* Informações */}
          <div style={{ flex: 1, minWidth: 150 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                marginBottom: 4,
                flexWrap: 'wrap',
              }}
            >
              <span
                style={{
                  fontWeight: 700,
                  fontSize: 13,
                  color: '#0EA5E9',
                }}
              >
                {act.id}
              </span>

              <span
                style={{
                  fontSize: 13,
                  fontWeight: 500,
                  color: '#374151',
                }}
              >
                {act.label}
              </span>
            </div>

            <div
              style={{
                fontSize: 12,
                color: '#64748B',
              }}
            >
              {act.detail}
            </div>

            <div
              style={{
                fontSize: 11,
                color: '#94A3B8',
                marginTop: 4,
              }}
            >
              Atualizado em {fmtDate(act.updatedAt)}
            </div>
          </div>

          {/* Status */}
          <div style={{ flexShrink: 0 }}>
            {renderActivityStatus(act)}
          </div>
        </div>
      ))}
    </div>
  )}
</div>

      <style>{`
        @media (max-width: 900px) { .kpi-grid { grid-template-columns: repeat(2, 1fr) !important; } }
        @media (max-width: 480px) { .kpi-grid { grid-template-columns: 1fr !important; } }
      `}</style>
    </div>
  );
}
