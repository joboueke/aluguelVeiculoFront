
import { useEffect, useState } from 'react';
import { manutencaoApi } from '../../services/manutencao';
import type { ManutencaoApi } from '../../services/manutencao';
import { veiculosApi } from '../../services/veiculos';
import type { VeiculoApi } from '../../services/veiculos';
import EmptyState from '../../components/EmptyState';

const fmtCurrency = (value: string | number | null): string => {
  if (value === null || value === '') return 'Não informado';

  const number = Number(value);

  if (!Number.isFinite(number)) return 'Valor inválido';

  return number.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
};

const fmtDate = (value: string | null): string => {
  if (!value) return 'Não informado';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return 'Data inválida';

  return date.toLocaleString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    dateStyle: 'short',
    timeStyle: 'short',
  });
};

function dateKey(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '';

  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const year = parts.find(p => p.type === 'year')?.value;
  const month = parts.find(p => p.type === 'month')?.value;
  const day = parts.find(p => p.type === 'day')?.value;

  return `${year}-${month}-${day}`;
}

function statusLabel(status: number): string {
  switch (status) {
    case 5:
      return 'Cancelada';
    default:
      return `Código ${status}`;
  }
}

function typeLabel(type: number): string {
  return `Tipo ${type}`;
}

function StatusBadge({ status }: { status: number }) {
  const cancelled = status === 5;

  return (
    <span
      style={{
        display: 'inline-flex',
        padding: '5px 10px',
        borderRadius: 6,
        fontSize: 12,
        fontWeight: 700,
        whiteSpace: 'nowrap',
        color: cancelled ? '#B91C1C' : '#475569',
        background: cancelled ? '#FEE2E2' : '#F1F5F9',
      }}
    >
      {statusLabel(status)}
    </span>
  );
}

function TypeBadge({ type }: { type: number }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        padding: '5px 10px',
        borderRadius: 6,
        fontSize: 12,
        fontWeight: 700,
        color: '#0369A1',
        background: '#E0F2FE',
        whiteSpace: 'nowrap',
      }}
    >
      {typeLabel(type)}
    </span>
  );
}

export default function MaintenancePage() {
  const [list, setList] = useState<ManutencaoApi[]>([]);
  const [vehicles, setVehicles] = useState<VeiculoApi[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [vehicleError, setVehicleError] = useState('');

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [periodStart, setPeriodStart] = useState('');
  const [periodEnd, setPeriodEnd] = useState('');

  const [selected, setSelected] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
const [veiculoId, setVeiculoId] = useState('');
const [descricao, setDescricao] = useState('');
const [quilometragem, setQuilometragem] = useState('');
const [valor, setValor] = useState('');
const [saving, setSaving] = useState(false);
const [formError, setFormError] = useState('');

async function cadastrarManutencao() {
  setSaving(true);
  setFormError('');

  try {
    await manutencaoApi.criar({
      veiculoId: Number(veiculoId),
      tipoServicoId: 1,
      manutencaoTipo: 1,
      descricao: descricao.trim(),
      quilometragem: Number(quilometragem),
      iniciado: new Date().toISOString(),
      valor: valor === '' ? undefined : Number(valor),
      status: 1,
    });

    setShowForm(false);
    setVeiculoId('');
    setDescricao('');
    setQuilometragem('');
    setValor('');

    await carregarDados();
  } catch (erro) {
    setFormError(
      erro instanceof Error
        ? erro.message
        : 'Erro ao cadastrar manutenção.'
    );
  } finally {
    setSaving(false);
  }
}
async function cancelarManutencao(id: string) {
  const confirmado = window.confirm(
    `Deseja cancelar a manutenção #${id}?`
  );

  if (!confirmado || saving) return;

  setSaving(true);

  try {
    await manutencaoApi.cancelar(id);
    await carregarDados();
  } catch (erro) {
    alert(
      erro instanceof Error
        ? erro.message
        : 'Erro ao cancelar manutenção.'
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
      const [manutencoesResult, veiculosResult] =
        await Promise.allSettled([
          manutencaoApi.listar(),
          veiculosApi.listar(),
        ]);

      if (
        manutencoesResult.status === 'fulfilled' &&
        Array.isArray(manutencoesResult.value)
      ) {
        setList(manutencoesResult.value);
      } else {
        setList([]);

        setError(
          manutencoesResult.status === 'rejected' &&
          manutencoesResult.reason instanceof Error
            ? manutencoesResult.reason.message
            : 'Não foi possível carregar as manutenções.',
        );
      }

      if (
        veiculosResult.status === 'fulfilled' &&
        Array.isArray(veiculosResult.value)
      ) {
        setVehicles(veiculosResult.value);
      } else {
        setVehicles([]);
        setVehicleError(
          'Não foi possível carregar os dados dos veículos.',
        );
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void carregarDados();
  }, []);

  function buscarVeiculo(id: string) {
    return vehicles.find(
      v => String(v.veiculo_id) === String(id),
    );
  }

  const selectedItem = list.find(
    m => m.manutencao_id === selected,
  );

  const selectedVehicle = selectedItem
    ? buscarVeiculo(selectedItem.veiculoId)
    : undefined;

  const availableTypes = Array.from(
    new Set(list.map(m => m.manutencao_tipo)),
  ).sort((a, b) => a - b);

  const availableStatuses = Array.from(
    new Set(list.map(m => m.manutencao_status)),
  ).sort((a, b) => a - b);

  const invalidPeriod = Boolean(
    periodStart && periodEnd && periodStart > periodEnd,
  );

  const filtered = list.filter(m => {
    if (invalidPeriod) return false;

    if (
      typeFilter !== 'all' &&
      String(m.manutencao_tipo) !== typeFilter
    ) return false;

    if (
      statusFilter !== 'all' &&
      String(m.manutencao_status) !== statusFilter
    ) return false;

    const vehicle = buscarVeiculo(m.veiculoId);

    const searchable = [
      m.manutencao_id,
      m.veiculoId,
      m.manutencao_descricao,
      vehicle?.veiculo_marca,
      vehicle?.veiculo_modelo,
      vehicle?.veiculo_placa,
    ].filter(Boolean).join(' ').toLowerCase();

    if (!searchable.includes(search.trim().toLowerCase())) {
      return false;
    }

    const inicio = dateKey(m.manutencao_iniciado);

    if ((periodStart || periodEnd) && !inicio) return false;
    if (periodStart && inicio < periodStart) return false;
    if (periodEnd && inicio > periodEnd) return false;

    return true;
  });

  const stats = [
    {
      label: 'Total de registros',
      value: list.length,
      color: '#1E3A5F',
    },
    {
      label: 'Canceladas',
      value: list.filter(m => m.manutencao_status === 5).length,
      color: '#DC2626',
    },
    {
      label: 'Não canceladas',
      value: list.filter(m => m.manutencao_status !== 5).length,
      color: '#0369A1',
    },
    {
      label: 'Veículos com registros',
      value: new Set(list.map(m => m.veiculoId)).size,
      color: '#15803D',
    },
  ];

  const cellStyle = {
    padding: '14px 16px',
    fontSize: 13,
    color: '#374151',
    whiteSpace: 'nowrap' as const,
  };

  return (
    <div style={{ padding: '32px 32px 64px' }}>

      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          marginBottom: 28,
          flexWrap: 'wrap',
          gap: 16,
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
            Gestão de Manutenções
          </h1>

          <p style={{ fontSize: 14, color: '#64748B' }}>
            Acompanhe os registros de manutenção da frota
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            className="btn-secondary"
            onClick={() => void carregarDados()}
            disabled={loading}
          >
            {loading ? 'Atualizando...' : 'Atualizar'}
          </button>

          <button
  className="btn-primary"
  onClick={() => setShowForm(!showForm)}
  disabled={loading || vehicles.length === 0 || saving}
>
  + Nova manutenção
</button>
        </div>
      </div>

      {showForm && (
  <form
    className="card"
    style={{
      padding: 24,
      marginBottom: 24,
      display: 'grid',
      gap: 12,
    }}
    onSubmit={e => {
      e.preventDefault();
      if (!saving && descricao.trim()) {
        void cadastrarManutencao();
      }
    }}
  >
    <h2>Nova manutenção</h2>

    <label>Veículo</label>
    <select
      className="form-input"
      value={veiculoId}
      onChange={e => setVeiculoId(e.target.value)}
      required
    >
      <option value="">Selecione um veículo</option>

      {vehicles.map(v => (
        <option
          key={v.veiculo_id}
          value={v.veiculo_id}
        >
          {v.veiculo_marca} {v.veiculo_modelo}
          {' - '}{v.veiculo_placa}
        </option>
      ))}
    </select>

    <label>Tipo de serviço</label>
    <input
      className="form-input"
      value="Troca de óleo"
      readOnly
    />

    <label>Descrição</label>
    <textarea
      className="form-input"
      value={descricao}
      onChange={e => setDescricao(e.target.value)}
      required
    />

    <label>Quilometragem</label>
    <input
      className="form-input"
      type="number"
      min="0"
      step="1"
      value={quilometragem}
      onChange={e => setQuilometragem(e.target.value)}
      required
    />

    <label>Custo (R$)</label>
    <input
      className="form-input"
      type="number"
      min="0"
      step="0.01"
      value={valor}
      onChange={e => setValor(e.target.value)}
    />

    {formError && (
      <p style={{ color: '#DC2626' }}>
        {formError}
      </p>
    )}

    <div style={{ display: 'flex', gap: 10 }}>
      <button
        className="btn-primary"
        type="submit"
        disabled={saving}
      >
        {saving ? 'Salvando...' : 'Salvar manutenção'}
      </button>

      <button
        className="btn-secondary"
        type="button"
        disabled={saving}
        onClick={() => setShowForm(false)}
      >
        Cancelar
      </button>
    </div>
  </form>
)}

      {/* Indicadores */}
      <div
        className="maint-stats"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 16,
          marginBottom: 28,
        }}
      >
        {stats.map(s => (
          <div
            key={s.label}
            className="stat-card"
            style={{ padding: 20 }}
          >
            <div
              style={{
                fontFamily: "'Plus Jakarta Sans'",
                fontSize: 30,
                fontWeight: 800,
                color: s.color,
              }}
            >
              {loading || error ? '—' : s.value}
            </div>

            <div
              style={{
                fontSize: 13,
                color: '#64748B',
                fontWeight: 500,
              }}
            >
              {s.label}
            </div>
          </div>
        ))}
      </div>

      {/* Filtros */}
      <div
        className="card"
        style={{ padding: 20, marginBottom: 24 }}
      >
        <div
          style={{
            display: 'flex',
            gap: 12,
            flexWrap: 'wrap',
            alignItems: 'center',
          }}
        >
          <div style={{ flex: '1 1 240px', minWidth: 200 }}>
            <input
              className="form-input"
              placeholder="Buscar por ID, veículo, placa ou descrição..."
              aria-label="Buscar manutenções"
              value={search}
              disabled={loading || !!error}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <select
            className="form-input"
            aria-label="Filtrar por tipo"
            value={typeFilter}
            disabled={loading || !!error}
            onChange={e => setTypeFilter(e.target.value)}
            style={{
  flex: '0 0 auto',
  width: 170,
  cursor: 'pointer',
}}
          >
            <option value="all">Tipo: todos</option>

            {availableTypes.map(type => (
              <option key={type} value={String(type)}>
                {typeLabel(type)}
              </option>
            ))}
          </select>

          <select
            className="form-input"
            aria-label="Filtrar por status"
            value={statusFilter}
            disabled={loading || !!error}
            onChange={e => setStatusFilter(e.target.value)}
            style={{
  flex: '0 0 auto',
  width: 170,
  cursor: 'pointer',
}}
          >
            <option value="all">Status: todos</option>

            {availableStatuses.map(status => (
              <option key={status} value={String(status)}>
                {statusLabel(status)}
              </option>
            ))}
          </select>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              flexWrap: 'wrap',
            }}
          >
            <input
              type="date"
              className="form-input"
              aria-label="Data inicial"
              value={periodStart}
              disabled={loading || !!error}
              onChange={e => setPeriodStart(e.target.value)}
              style={{ width: 150 }}
            />

            <span style={{ color: '#94A3B8', fontSize: 13 }}>
              até
            </span>

            <input
              type="date"
              className="form-input"
              aria-label="Data final"
              value={periodEnd}
              disabled={loading || !!error}
              onChange={e => setPeriodEnd(e.target.value)}
              style={{ width: 150 }}
            />
          </div>

          <button
            className="btn-secondary"
            onClick={() => {
              setSearch('');
              setTypeFilter('all');
              setStatusFilter('all');
              setPeriodStart('');
              setPeriodEnd('');
            }}
          >
            Limpar filtros
          </button>
        </div>

        {invalidPeriod && (
          <p style={{ color: '#DC2626', fontSize: 13, marginTop: 12 }}>
            A data inicial não pode ser posterior à data final.
          </p>
        )}
      </div>

      {/* Aviso de falha da Frota */}
      {vehicleError && !loading && (
        <div
          style={{
            padding: 14,
            marginBottom: 16,
            background: '#FFFBEB',
            color: '#92400E',
            borderRadius: 8,
            fontSize: 13,
          }}
        >
          {vehicleError} Os registros serão exibidos utilizando
          os identificadores dos veículos.
        </div>
      )}

      {/* Tabela */}
      <div className="card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div
            style={{
              padding: 48,
              textAlign: 'center',
              color: '#64748B',
            }}
          >
            Carregando manutenções...
          </div>
        ) : error ? (
          <div style={{ padding: 32, textAlign: 'center' }}>
            <p style={{ color: '#DC2626', marginBottom: 16 }}>
              {error}
            </p>

            <button
              className="btn-secondary"
              onClick={() => void carregarDados()}
            >
              Tentar novamente
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon="🔧"
            title="Nenhuma manutenção encontrada"
            description="Não existem registros correspondentes aos filtros."
          />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr
                  style={{
                    background: '#F8FAFC',
                    borderBottom: '1px solid #E2E8F0',
                  }}
                >
                  {[
                    'Código',
                    'Veículo',
                    'Placa',
                    'Tipo',
                    'Quilometragem',
                    'Início',
                    'Previsão',
                    'Status',
                    'Custo',
                    'Ações',
                  ].map(h => (
                    <th
                      key={h}
                      style={{
                        padding: '12px 16px',
                        fontSize: 12,
                        fontWeight: 700,
                        color: '#64748B',
                        textAlign: 'left',
                        whiteSpace: 'nowrap',
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {filtered.map(m => {
                  const vehicle = buscarVeiculo(m.veiculoId);

                  return (
                    <tr
                      key={m.manutencao_id}
                      className="table-row"
                      style={{ borderBottom: '1px solid #F1F5F9' }}
                    >
                      <td style={cellStyle}>
                        <button
                          onClick={() => setSelected(m.manutencao_id)}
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
                          #{m.manutencao_id}
                        </button>
                      </td>

                      <td style={{ ...cellStyle, fontWeight: 700 }}>
                        {vehicle
                          ? `${vehicle.veiculo_marca} ${vehicle.veiculo_modelo}`
                          : `Veículo #${m.veiculoId}`}
                      </td>

                      <td style={cellStyle}>
                        <span
                          style={{
                            fontFamily: 'monospace',
                            fontSize: 12,
                            fontWeight: 600,
                            background: '#F1F5F9',
                            padding: '3px 8px',
                            borderRadius: 4,
                          }}
                        >
                          {vehicle?.veiculo_placa ?? '—'}
                        </span>
                      </td>

                      <td style={cellStyle}>
                        <TypeBadge type={m.manutencao_tipo} />
                      </td>

                      <td style={cellStyle}>
                        {m.manutencao_quilometragem.toLocaleString('pt-BR')} km
                      </td>

                      <td style={cellStyle}>
                        {fmtDate(m.manutencao_iniciado)}
                      </td>

                      <td style={cellStyle}>
                        {fmtDate(m.manutencao_previsao_termino)}
                      </td>

                      <td style={cellStyle}>
                        <StatusBadge status={m.manutencao_status} />
                      </td>

                      <td
                        style={{
                          ...cellStyle,
                          fontWeight: 700,
                          color: '#1E3A5F',
                        }}
                      >
                        {fmtCurrency(m.manutencao_custo_total)}
                      </td>

                      <td style={cellStyle}>
  <div style={{ display: 'flex', gap: 8 }}>
    <button
      className="btn-secondary"
      onClick={() => setSelected(m.manutencao_id)}
      style={{ fontSize: 12, padding: '6px 10px' }}
    >
      Detalhes
    </button>

    {m.manutencao_status !== 5 && (
      <button
        className="btn-secondary"
        disabled={saving}
        onClick={() =>
          void cancelarManutencao(m.manutencao_id)
        }
        style={{
          fontSize: 12,
          padding: '6px 10px',
          color: '#DC2626',
          borderColor: '#FECACA',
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

      {!loading && !error && (
        <p
          style={{
            fontSize: 12,
            color: '#64748B',
            marginTop: 14,
          }}
        >
          Exibindo {filtered.length} de {list.length} registros.
          Os códigos de tipo e status serão traduzidos após
          a confirmação do contrato do microserviço.
        </p>
      )}

      {/* Painel de detalhes */}
      {selectedItem && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 500,
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(15,23,42,0.4)',
              backdropFilter: 'blur(2px)',
            }}
            onClick={() => setSelected(null)}
          />

          <div
            className="slide-in"
            role="dialog"
            aria-modal="true"
            aria-labelledby="maintenance-detail-title"
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: 520,
              background: '#fff',
              height: '100vh',
              overflow: 'auto',
              padding: 32,
              boxShadow: '-8px 0 32px rgba(0,0,0,0.12)',
            }}
          >
            {/* Cabeçalho do painel */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 24,
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 12,
                    color: '#94A3B8',
                    fontWeight: 600,
                    marginBottom: 4,
                  }}
                >
                  Manutenção
                </div>

                <h2
                  id="maintenance-detail-title"
                  style={{
                    fontFamily: "'Plus Jakarta Sans'",
                    fontSize: 22,
                    fontWeight: 800,
                    color: '#1F2937',
                  }}
                >
                  #{selectedItem.manutencao_id}
                </h2>
              </div>

              <button
                aria-label="Fechar detalhes"
                onClick={() => setSelected(null)}
                style={{
                  background: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  cursor: 'pointer',
                  borderRadius: 8,
                  width: 36,
                  height: 36,
                  color: '#64748B',
                  fontSize: 20,
                }}
              >
                ×
              </button>
            </div>

            {/* Status e tipo */}
            <div
              style={{
                display: 'flex',
                gap: 8,
                marginBottom: 24,
              }}
            >
              <StatusBadge status={selectedItem.manutencao_status} />
              <TypeBadge type={selectedItem.manutencao_tipo} />
            </div>

            {/* Veículo */}
            <div
              style={{
                padding: 16,
                background: '#F8FAFC',
                borderRadius: 12,
                marginBottom: 24,
              }}
            >
              <div
                style={{
                  fontWeight: 800,
                  fontSize: 16,
                  color: '#1F2937',
                  fontFamily: "'Plus Jakarta Sans'",
                }}
              >
                {selectedVehicle
                  ? `${selectedVehicle.veiculo_marca} ${selectedVehicle.veiculo_modelo}`
                  : `Veículo #${selectedItem.veiculoId}`}
              </div>

              <div
                style={{
                  fontSize: 13,
                  color: '#64748B',
                  marginTop: 6,
                }}
              >
                Placa: <strong>
                  {selectedVehicle?.veiculo_placa ?? 'Não disponível'}
                </strong>
              </div>

              <div
                style={{
                  fontSize: 13,
                  color: '#64748B',
                  marginTop: 4,
                }}
              >
                Identificador: #{selectedItem.veiculoId}
              </div>
            </div>

            {/* Informações gerais */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 12,
                marginBottom: 24,
              }}
            >
              {[
                [
                  'Quilometragem registrada',
                  `${selectedItem.manutencao_quilometragem.toLocaleString('pt-BR')} km`,
                ],
                [
                  'Custo total',
                  fmtCurrency(selectedItem.manutencao_custo_total),
                ],
                [
                  'Data de início',
                  fmtDate(selectedItem.manutencao_iniciado),
                ],
                [
                  'Previsão de término',
                  fmtDate(selectedItem.manutencao_previsao_termino),
                ],
                [
                  'Data de conclusão',
                  fmtDate(selectedItem.manutencao_concluido),
                ],
                [
                  'Usuário responsável',
                  selectedItem.usuario_id
                    ? `Usuário #${selectedItem.usuario_id}`
                    : 'Não informado',
                ],
                [
                  'Tipo de serviço',
                  `Código ${selectedItem.tipo_servico_id}`,
                ],
                [
                  'Status',
                  statusLabel(selectedItem.manutencao_status),
                ],
                [
                  'Criada em',
                  fmtDate(selectedItem.manutencao_criado),
                ],
                [
                  'Última atualização',
                  fmtDate(selectedItem.manutencao_atualizado),
                ],
              ].map(([label, value]) => (
                <div
                  key={label}
                  style={{
                    padding: 12,
                    background: '#F8FAFC',
                    borderRadius: 8,
                  }}
                >
                  <div
                    style={{
                      fontSize: 11,
                      color: '#94A3B8',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      marginBottom: 4,
                    }}
                  >
                    {label}
                  </div>

                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 700,
                      color: '#1F2937',
                      overflowWrap: 'anywhere',
                    }}
                  >
                    {value}
                  </div>
                </div>
              ))}
            </div>

            {/* Descrição */}
            <div style={{ marginBottom: 24 }}>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: '#64748B',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  marginBottom: 8,
                }}
              >
                Descrição
              </div>

              <p
                style={{
                  fontSize: 13,
                  color: '#374151',
                  lineHeight: 1.7,
                  margin: 0,
                  padding: '12px 14px',
                  background: '#F8FAFC',
                  borderRadius: 8,
                  whiteSpace: 'pre-wrap',
                  overflowWrap: 'anywhere',
                }}
              >
                {selectedItem.manutencao_descricao}
              </p>
            </div>

            {/* Serviços realizados */}
            <div style={{ marginBottom: 24 }}>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: '#64748B',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  marginBottom: 8,
                }}
              >
                Serviços realizados
              </div>

              <p
                style={{
                  fontSize: 13,
                  color: '#64748B',
                  lineHeight: 1.6,
                  padding: 14,
                  background: '#F8FAFC',
                  borderRadius: 8,
                }}
              >
                O detalhamento dos serviços realizados ainda
                não está disponível na API.
              </p>
            </div>

            <button
              className="btn-secondary"
              onClick={() => setSelected(null)}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              Fechar detalhes
            </button>
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 900px) {
          .maint-stats {
            grid-template-columns: repeat(2, 1fr) !important;
          }
        }
      `}</style>
    </div>
  );
}
