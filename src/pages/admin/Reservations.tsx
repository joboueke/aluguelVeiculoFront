import { useEffect, useState } from 'react';

import { reservasApi } from '../../services/reservas';
import type { ReservaApi } from '../../services/reservas';

import { veiculosApi } from '../../services/veiculos';
import type { VeiculoApi } from '../../services/veiculos';

import { statusDaReserva } from '../../services/status';

import type { ReservationStatus } from '../../data/mock';
import { ReservationBadge } from '../../components/Badge';
import EmptyState from '../../components/EmptyState';

const fmtCurrency = (value: string | number | null) => {
  if (value === null || String(value).trim() === '') {
    return '—';
  }

  const numero = Number(value);

  return Number.isFinite(numero)
    ? numero.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
      })
    : '—';
};

const fmtDate = (value: string | null) => {
  if (!value) return '—';

  const data = new Date(value);

  if (Number.isNaN(data.getTime())) return '—';

  return data.toLocaleString('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'America/Sao_Paulo',
  });
};



export default function Reservations() {
 const [list, setList] = useState<ReservaApi[]>([]);
const [vehicles, setVehicles] = useState<VeiculoApi[]>([]);

const [loading, setLoading] = useState(true);
const [error, setError] = useState('');
const [vehicleError, setVehicleError] = useState('');

const [search, setSearch] = useState('');
const [statusFilter, setStatusFilter] = useState<ReservationStatus | 'all'>('all');
const [selected, setSelected] = useState<string | null>(null);
const [saving, setSaving] = useState(false);

async function cancelarReserva(id: string) {
  if (saving) return;

  const confirmado = window.confirm(
    `Deseja cancelar a reserva #${id} e suas cobranças associadas?`
  );

  if (!confirmado) return;

  setSaving(true);

  try {
    const reservaCancelada = await reservasApi.cancelar(id);

    setList(lista =>
      lista.map(r =>
        r.reserva_id === id ? reservaCancelada : r
      )
    );

    await carregarDados();
  } catch (err) {
    window.alert(
      err instanceof Error
        ? err.message
        : 'Não foi possível cancelar a reserva.'
    );
  } finally {
    setSaving(false);
  }
}
async function carregarDados() {
  setLoading(true);
  setError('');
  setVehicleError('');
  setSelected(null);

  try {
    const [resultadoReservas, resultadoVeiculos] =
      await Promise.allSettled([
        reservasApi.listar(),
        veiculosApi.listar(),
      ]);

    if (resultadoReservas.status === 'fulfilled') {
      setList(resultadoReservas.value);
    } else {
      setList([]);
      setError(
        resultadoReservas.reason instanceof Error
          ? resultadoReservas.reason.message
          : 'Não foi possível carregar as reservas.'
      );
    }

    if (resultadoVeiculos.status === 'fulfilled') {
      setVehicles(resultadoVeiculos.value);
    } else {
      setVehicles([]);
      setVehicleError(
        'Não foi possível carregar as informações dos veículos.'
      );
    }
  } catch (err) {
    setList([]);
    setVehicles([]);
    setError(
      err instanceof Error
        ? err.message
        : 'Erro inesperado ao carregar os dados.'
    );
  } finally {
    setLoading(false);
  }
}

useEffect(() => {
  carregarDados();
}, []);

  function buscarVeiculo(id: string): VeiculoApi | undefined {
  return vehicles.find(v => String(v.veiculo_id) === String(id));
}

function obterStatus(codigo: number): ReservationStatus | null {
  try {
    return statusDaReserva(codigo);
  } catch {
    return null;
  }
}

const filtered = list.filter(r => {
  const status = obterStatus(r.reserva_status);
  const veiculo = buscarVeiculo(r.reserva_veiculo_id);

  if (statusFilter !== 'all' && status !== statusFilter) {
    return false;
  }

  const textoBusca = [
    r.reserva_id,
    r.usuario_id,
    r.reserva_veiculo_id,
    veiculo?.veiculo_marca,
    veiculo?.veiculo_modelo,
    veiculo?.veiculo_placa,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  return textoBusca.includes(search.trim().toLowerCase());
});

const selectedRes = list.find(r => r.reserva_id === selected);

const selectedVehicle = selectedRes
  ? buscarVeiculo(selectedRes.reserva_veiculo_id)
  : undefined;
  const stats = [
  {
    label: 'Total de reservas',
    value: list.length,
    color: '#1E3A5F',
  },
  {
    label: 'Pendentes',
    value: list.filter(r => r.reserva_status === 1).length,
    color: '#F59E0B',
  },
  {
    label: 'Confirmadas',
    value: list.filter(r => r.reserva_status === 2).length,
    color: '#0369A1',
  },
  {
    label: 'Em andamento',
    value: list.filter(r => r.reserva_status === 3).length,
    color: '#6D28D9',
  },
];



  const ActionButton = ({ label, onClick, color = '#374151', bg = '#fff', border = '#E2E8F0' }: { label: string; onClick: () => void; color?: string; bg?: string; border?: string }) => (
    <button onClick={onClick} style={{ padding: '5px 10px', border: `1px solid ${border}`, background: bg, borderRadius: 6, cursor: 'pointer', fontSize: 12, fontWeight: 600, color, fontFamily: "'Plus Jakarta Sans'" }}>{label}</button>
  );



  return (
    <div style={{ padding: '32px 32px 64px' }}>
      <div style={{
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  marginBottom: 28,
  flexWrap: 'wrap',
  gap: 16,
}}>
  <div>
    <h1 style={{
      fontFamily: "'Plus Jakarta Sans', sans-serif",
      fontSize: 26,
      fontWeight: 800,
      color: '#1F2937',
      marginBottom: 4,
    }}>
      Gestão de Reservas
    </h1>

    <p style={{ fontSize: 14, color: '#64748B' }}>
      Consulte todas as reservas de veículos
    </p>
  </div>

  <button
    className="btn-secondary"
    onClick={carregarDados}
    disabled={loading}
    style={{
      opacity: loading ? 0.6 : 1,
      cursor: loading ? 'not-allowed' : 'pointer',
    }}
  >
    {loading ? 'Carregando...' : 'Atualizar listagem'}
  </button>
</div>


      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 28 }} className="res-stats">
        {stats.map(s => (
          <div key={s.label} className="stat-card" style={{ padding: 20 }}>
            <div style={{
  fontFamily: "'Plus Jakarta Sans'",
  fontSize: 30,
  fontWeight: 800,
  color: s.color,
}}>
  {loading || error ? '—' : s.value}
</div>
            <div style={{ fontSize: 13, color: '#64748B', fontWeight: 500 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card" style={{ padding: 20, marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }}><circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/><path d="m21 21-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
           <input
  className="form-input"
  placeholder="Buscar por ID, marca, modelo ou placa..."
  aria-label="Buscar reservas"
  value={search}
  onChange={e => setSearch(e.target.value)}
  disabled={loading || Boolean(error)}
  style={{ paddingLeft: 38 }}
/>
          </div>
          <select
  className="form-input"
  aria-label="Filtrar reservas por status"
  value={statusFilter}
  onChange={e => setStatusFilter(e.target.value as typeof statusFilter)}
  disabled={loading || Boolean(error)}
  style={{
    appearance: 'none',
    cursor: 'pointer',
    width: 'auto',
  }}
>
            <option value="all">Todos os status</option>
            <option value="pending">Pendente</option>
            <option value="confirmed">Confirmada</option>
            <option value="in_progress">Em andamento</option>
            <option value="finished">Finalizada</option>
            <option value="cancelled">Cancelada</option>
          </select>
        </div>
      </div>
{!loading && !error && vehicleError && (
  <div
    role="alert"
    style={{
      padding: '14px 16px',
      marginBottom: 20,
      background: '#FFFBEB',
      border: '1px solid #FDE68A',
      borderRadius: 8,
      color: '#92400E',
      fontSize: 13,
    }}
  >
    {vehicleError} As reservas serão exibidas utilizando
    os IDs dos veículos.
  </div>
)}
      {/* Table */}
<div className="card" style={{ overflow: 'hidden' }}>
  {loading ? (
    <div
      role="status"
      style={{
        padding: 48,
        textAlign: 'center',
        color: '#64748B',
        fontSize: 14,
      }}
    >
      Carregando reservas...
    </div>
  ) : error ? (
    <div
      role="alert"
      style={{
        padding: 32,
        textAlign: 'center',
      }}
    >
      <h3 style={{
        color: '#DC2626',
        fontSize: 16,
        marginBottom: 8,
      }}>
        Não foi possível carregar as reservas
      </h3>

      <p style={{
        color: '#64748B',
        fontSize: 13,
        marginBottom: 20,
      }}>
        {error}
      </p>

      <button
        className="btn-secondary"
        onClick={carregarDados}
      >
        Tentar novamente
      </button>
    </div>
  ) : filtered.length === 0 ? (
    <EmptyState
      icon="📋"
      title="Nenhuma reserva encontrada"
      description={
        list.length === 0
          ? 'Não existem reservas cadastradas.'
          : 'Tente ajustar os filtros de busca.'
      }
    />
  ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                  {[
  'ID',
  'Usuário',
  'Veículo',
  'Retirada prevista',
  'Devolução prevista',
  'Valor estimado',
  'Status',
  'Ações',
].map(h => (
                    <th key={h} style={{ padding: '12px 16px', fontSize: 12, fontWeight: 700, color: '#64748B', textAlign: 'left', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
  {filtered.map((r, i) => {
    const veiculo = buscarVeiculo(r.reserva_veiculo_id);
    const status = obterStatus(r.reserva_status);

    return (
      <tr
        key={r.reserva_id}
        className="table-row"
        style={{
          borderBottom:
            i < filtered.length - 1
              ? '1px solid #F1F5F9'
              : 'none',
        }}
      >
        <td style={{ padding: '14px 16px' }}>
          <button
            onClick={() => setSelected(r.reserva_id)}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontFamily: "'Plus Jakarta Sans'",
              fontWeight: 800,
              fontSize: 13,
              color: '#0EA5E9',
            }}
          >
            #{r.reserva_id}
          </button>
        </td>

        <td style={{ padding: '14px 16px' }}>
          <div style={{
            fontSize: 13,
            fontWeight: 600,
            color: '#1F2937',
          }}>
            Usuário #{r.usuario_id}
          </div>

          <div style={{ fontSize: 11, color: '#94A3B8' }}>
            ID em Reservas
          </div>
        </td>

        <td style={{ padding: '14px 16px' }}>
          <div style={{
            fontSize: 13,
            fontWeight: 600,
            color: '#1F2937',
          }}>
            {veiculo
              ? `${veiculo.veiculo_marca} ${veiculo.veiculo_modelo}`
              : `Veículo #${r.reserva_veiculo_id}`}
          </div>

          <div style={{ fontSize: 11, color: '#94A3B8' }}>
            {veiculo?.veiculo_placa ||
              'Informações indisponíveis'}
          </div>
        </td>

        <td style={{
          padding: '14px 16px',
          fontSize: 13,
          color: '#374151',
          whiteSpace: 'nowrap',
        }}>
          {fmtDate(r.reserva_retirada_prevista)}
        </td>

        <td style={{
          padding: '14px 16px',
          fontSize: 13,
          color: '#374151',
          whiteSpace: 'nowrap',
        }}>
          {fmtDate(r.reserva_devolucao_prevista)}
        </td>

        <td style={{
          padding: '14px 16px',
          fontSize: 13,
          fontWeight: 700,
          color: '#1E3A5F',
          whiteSpace: 'nowrap',
        }}>
          {fmtCurrency(r.reserva_valor_estimado)}
        </td>

        <td style={{ padding: '14px 16px' }}>
          {status ? (
            <ReservationBadge status={status} />
          ) : (
            <span style={{
              fontSize: 12,
              color: '#64748B',
              fontWeight: 600,
            }}>
              Status desconhecido ({r.reserva_status})
            </span>
          )}
        </td>

        <td style={{ padding: '14px 16px' }}>
  <div style={{ display: 'flex', gap: 8 }}>
    <ActionButton
      label="Detalhes"
      onClick={() => setSelected(r.reserva_id)}
    />

    {r.reserva_status === 1 && (
      <button
        onClick={() => cancelarReserva(r.reserva_id)}
        disabled={saving || loading}
        style={{
          padding: '5px 10px',
          border: '1px solid #FECACA',
          background: '#FEF2F2',
          borderRadius: 6,
          cursor: saving ? 'not-allowed' : 'pointer',
          fontSize: 12,
          fontWeight: 600,
          color: '#DC2626',
          fontFamily: "'Plus Jakarta Sans'",
          opacity: saving ? 0.6 : 1,
        }}
      >
        Cancelar
      </button>
    )}
  </div>
</td>
      </tr>
    );
  })}
</tbody>
            </table>
          </div>
        )}
      </div>


      {/* Detail drawer */}
{selectedRes && (
  <div style={{
    position: 'fixed',
    inset: 0,
    zIndex: 500,
    display: 'flex',
    justifyContent: 'flex-end',
  }}>
    {/* Fundo do painel */}
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: 'rgba(15,23,42,0.4)',
        backdropFilter: 'blur(2px)',
      }}
      onClick={() => setSelected(null)}
    />

    {/* Painel lateral */}
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reservation-details-title"
      className="slide-in"
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: 480,
        background: '#fff',
        height: '100vh',
        overflow: 'auto',
        padding: 32,
        boxShadow: '-8px 0 32px rgba(0,0,0,0.12)',
      }}
    >
      {/* Cabeçalho */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 24,
      }}>
        <h2
          id="reservation-details-title"
          style={{
            fontFamily: "'Plus Jakarta Sans'",
            fontSize: 20,
            fontWeight: 800,
            color: '#1F2937',
          }}
        >
          Reserva #{selectedRes.reserva_id}
        </h2>

        <button
          aria-label="Fechar detalhes da reserva"
          onClick={() => setSelected(null)}
          style={{
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            color: '#64748B',
          }}
        >
          <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
            <path
              d="M18 6L6 18M6 6l12 12"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>

      {/* Status */}
      <div style={{ marginBottom: 24 }}>
        {(() => {
          const status = obterStatus(selectedRes.reserva_status);

          return status ? (
            <ReservationBadge status={status} />
          ) : (
            <span style={{ fontSize: 13, color: '#64748B' }}>
              Status desconhecido ({selectedRes.reserva_status})
            </span>
          );
        })()}
      </div>

      {/* Informações do veículo */}
      <section style={{ marginBottom: 24 }}>
        <h3 style={{
          fontSize: 12,
          fontWeight: 700,
          color: '#64748B',
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          marginBottom: 12,
        }}>
          Veículo
        </h3>

        <div style={{
          display: 'flex',
          gap: 12,
          alignItems: 'center',
          padding: 14,
          background: '#F8FAFC',
          borderRadius: 10,
        }}>
          <div style={{ fontSize: 32 }}>🚗</div>

          <div>
            <div style={{
              fontWeight: 700,
              fontSize: 15,
              color: '#1F2937',
            }}>
              {selectedVehicle
                ? `${selectedVehicle.veiculo_marca} ${selectedVehicle.veiculo_modelo}`
                : `Veículo #${selectedRes.reserva_veiculo_id}`}
            </div>

            <div style={{ fontSize: 12, color: '#64748B' }}>
              {selectedVehicle?.veiculo_placa ||
                'Placa indisponível'}
            </div>

            <div style={{ fontSize: 12, color: '#64748B' }}>
              ID do veículo: {selectedRes.reserva_veiculo_id}
            </div>
          </div>
        </div>
      </section>

      {/* Informações do usuário */}
      <section style={{ marginBottom: 24 }}>
        <h3 style={{
          fontSize: 12,
          fontWeight: 700,
          color: '#64748B',
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          marginBottom: 12,
        }}>
          Usuário
        </h3>

        <div style={{
          padding: 14,
          background: '#F8FAFC',
          borderRadius: 10,
        }}>
          <div style={{
            fontSize: 14,
            fontWeight: 700,
            color: '#1F2937',
          }}>
            Usuário #{selectedRes.usuario_id}
          </div>

          <p style={{
            fontSize: 12,
            color: '#64748B',
            marginTop: 6,
          }}>
            Identificador no microserviço de Reservas.
            Os demais dados cadastrais estão indisponíveis
            nesta consulta.
          </p>
        </div>
      </section>

      {/* Período e valor */}
      <section style={{ marginBottom: 24 }}>
        <h3 style={{
          fontSize: 12,
          fontWeight: 700,
          color: '#64748B',
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          marginBottom: 12,
        }}>
          Período e valor
        </h3>

        <div style={{
          background: '#F0F9FF',
          border: '1px solid #BAE6FD',
          borderRadius: 10,
          padding: 16,
        }}>
          {[
            [
              'Retirada prevista',
              fmtDate(selectedRes.reserva_retirada_prevista),
            ],
            [
              'Devolução prevista',
              fmtDate(selectedRes.reserva_devolucao_prevista),
            ],
            [
              'Retirada real',
              fmtDate(selectedRes.reserva_retirada_real),
            ],
            [
              'Devolução real',
              fmtDate(selectedRes.reserva_devolucao_real),
            ],
          ].map(([label, value]) => (
            <div
              key={label}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: 12,
                fontSize: 13,
                marginBottom: 12,
              }}
            >
              <span style={{ color: '#64748B' }}>
                {label}
              </span>

              <span style={{
                fontWeight: 600,
                color: '#1F2937',
                textAlign: 'right',
              }}>
                {value}
              </span>
            </div>
          ))}

          <div style={{
            height: 1,
            background: '#BAE6FD',
            margin: '12px 0',
          }} />

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 15,
            fontWeight: 800,
            color: '#0369A1',
          }}>
            <span>Total estimado</span>

            <span>
              {fmtCurrency(selectedRes.reserva_valor_estimado)}
            </span>
          </div>
        </div>
      </section>

      {/* Registro da reserva */}
      <section style={{ marginBottom: 24 }}>
        <h3 style={{
          fontSize: 12,
          fontWeight: 700,
          color: '#64748B',
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          marginBottom: 12,
        }}>
          Registro da reserva
        </h3>

        {[
          ['Criada em', fmtDate(selectedRes.reserva_criada)],
          ['Atualizada em', fmtDate(selectedRes.reserva_atualizada)],
          ['Cancelada em', fmtDate(selectedRes.reserva_cancelada)],
        ].map(([label, value]) => (
          <div
            key={label}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: 12,
              fontSize: 13,
              marginBottom: 10,
            }}
          >
            <span style={{ color: '#64748B' }}>
              {label}
            </span>

            <span style={{
              fontWeight: 600,
              color: '#1F2937',
              textAlign: 'right',
            }}>
              {value}
            </span>
          </div>
        ))}
      </section>

      {/* Fechar */}
      <button
        className="btn-secondary"
        onClick={() => setSelected(null)}
        style={{ width: '100%' }}
      >
        Fechar detalhes
      </button>
    </div>
  </div>
)}





      <style>{`
        @media (max-width: 640px) { .res-stats { grid-template-columns: repeat(2, 1fr) !important; } }
      `}</style>
    </div>
  );
}
