
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router';
import { veiculosApi } from '../../services/veiculos';
import type { VeiculoApi } from '../../services/veiculos';
import { statusDaFrota } from '../../services/status';
import { ApiError, authApi, reservasApi } from '../../services';
import EmptyState from '../../components/EmptyState';

export default function VehicleDetails() {
  const { id } = useParams();

  const [vehicle, setVehicle] = useState<VeiculoApi | null>(null);
  const [category, setCategory] = useState('Sem categoria');
  const [dailyRate, setDailyRate] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [retirada, setRetirada] = useState('');
  const [devolucao, setDevolucao] = useState('');
  const [enviandoReserva, setEnviandoReserva] = useState(false);
  const [erroReserva, setErroReserva] = useState('');
  const [reservaCriada, setReservaCriada] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;

    async function carregarVeiculo() {
      try {
        setLoading(true);
        setError('');
        setVehicle(null);
        setDailyRate(null);

        if (!id) {
          throw new Error('Identificador do veículo não informado.');
        }

        const [dados, categorias] = await Promise.all([
          veiculosApi.buscarPorId(id),
          veiculosApi.listarCategorias(),
        ]);

        const categoria = categorias.find(
          c => c.categoria_veiculo_id === dados.categoria_veiculo_id
        );

        const diaria = categoria
          ? Number(categoria.categoria_veiculo_valor_diaria)
          : null;

        if (ativo) {
          setVehicle(dados);
          setCategory(
            categoria?.categoria_veiculo_nome ?? 'Sem categoria'
          );
          setDailyRate(
            diaria !== null &&
            Number.isFinite(diaria) &&
            diaria >= 0
              ? diaria
              : null
          );
        }
      } catch (erro) {
        if (ativo) {
          setError(
            erro instanceof Error
              ? erro.message
              : 'Não foi possível carregar o veículo.'
          );
        }
      } finally {
        if (ativo) setLoading(false);
      }
    }

    carregarVeiculo();

    return () => {
      ativo = false;
    };
  }, [id]);

  const fmtCurrency = (n: number) =>
    n.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });

  // Data de hoje no formato AAAA-MM-DD, no fuso local.
  const hoje = new Date().toLocaleDateString('en-CA');

  // Dias entre retirada e devolução, com mínimo de 1, como a Reserva calcula.
  const diasDeAluguel = (() => {
    if (!retirada || !devolucao) return 0;
    const inicio = new Date(`${retirada}T00:00:00`).getTime();
    const fim = new Date(`${devolucao}T00:00:00`).getTime();
    if (!(fim > inicio)) return 0;
    return Math.ceil((fim - inicio) / 86400000);
  })();

  // Estimativa só para exibir. O valor final é calculado pela Reserva.
  const estimativa =
    dailyRate !== null && diasDeAluguel > 0 ? dailyRate * diasDeAluguel : null;

  async function confirmarReserva() {
    if (!vehicle) return;
    setErroReserva('');

    if (!authApi.estaLogado()) {
      setErroReserva('Entre na sua conta para fazer a reserva.');
      return;
    }
    if (!retirada || !devolucao) {
      setErroReserva('Informe as datas de retirada e devolução.');
      return;
    }
    if (retirada < hoje) {
      setErroReserva('A retirada não pode ser em data passada.');
      return;
    }
    if (diasDeAluguel === 0) {
      setErroReserva('A devolução deve ser depois da retirada.');
      return;
    }

    setEnviandoReserva(true);
    try {
      const reserva = await reservasApi.criar({
        veiculoId: Number(vehicle.veiculo_id),
        retiradaPrevista: new Date(`${retirada}T00:00:00`).toISOString(),
        devolucaoPrevista: new Date(`${devolucao}T00:00:00`).toISOString(),
      });
      setReservaCriada(reserva.reserva_id);
    } catch (erro) {
      if (erro instanceof ApiError && erro.status === 401) {
        setErroReserva('Sua sessão expirou. Entre novamente para reservar.');
      } else {
        setErroReserva(
          erro instanceof Error ? erro.message : 'Não foi possível fazer a reserva.'
        );
      }
    } finally {
      setEnviandoReserva(false);
    }
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 60 }}>
        <p>Carregando detalhes do veículo...</p>
      </div>
    );
  }

  if (error || !vehicle) {
    return (
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: 40 }}>
        <EmptyState
          icon="⚠️"
          title="Não foi possível carregar o veículo"
          description={error || 'Veículo não encontrado.'}
          action={
            <Link to="/vehicles" className="btn-primary">
              Voltar ao catálogo
            </Link>
          }
        />
      </div>
    );
  }

  const specs = [
    { label: 'Marca', value: vehicle.veiculo_marca },
    { label: 'Modelo', value: vehicle.veiculo_modelo },
    {
      label: 'Ano de fabricação',
      value: vehicle.veiculo_ano_fabricacao,
    },
    {
      label: 'Ano do modelo',
      value: vehicle.veiculo_ano_modelo,
    },
    {
      label: 'Cor',
      value: vehicle.veiculo_cor ?? 'Não informada',
    },
    { label: 'Categoria', value: category },
    {
      label: 'Quilometragem',
      value: `${vehicle.veiculo_quilometragem.toLocaleString('pt-BR')} km`,
    },
    { label: 'Placa', value: vehicle.veiculo_placa },
  ];

  return (
    <div
      style={{
        background: '#F8FAFC',
        minHeight: '100vh',
        padding: '32px 0 64px',
      }}
    >
      <div
        style={{
          maxWidth: 1100,
          margin: '0 auto',
          padding: '0 24px',
        }}
      >
        {/* Breadcrumb */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            marginBottom: 28,
            fontSize: 13,
            color: '#64748B',
          }}
        >
          <Link
            to="/vehicles"
            style={{
              color: '#0EA5E9',
              textDecoration: 'none',
              fontWeight: 500,
            }}
          >
            Veículos
          </Link>
          <span>›</span>
          <span>
            {vehicle.veiculo_marca} {vehicle.veiculo_modelo}
          </span>
        </div>

        <div
          className="details-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 360px',
            gap: 32,
            alignItems: 'start',
          }}
        >
          {/* Informações do veículo */}
          <div>
            <div
              className="card"
              style={{
                overflow: 'hidden',
                marginBottom: 24,
              }}
            >
              <div
                style={{
                  height: 320,
                  background: '#E2E8F0',
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 110,
                }}
              >
                🚘

                <span
                  style={{
                    position: 'absolute',
                    top: 16,
                    left: 16,
                    background: '#F1F5F9',
                    color: '#475569',
                    padding: '6px 12px',
                    borderRadius: 20,
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  {statusDaFrota(vehicle.veiculo_status)}
                </span>
              </div>
            </div>

            <div className="card" style={{ padding: 28 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  marginBottom: 20,
                  flexWrap: 'wrap',
                  gap: 12,
                }}
              >
                <div>
                  <h1
                    style={{
                      fontFamily: "'Plus Jakarta Sans', sans-serif",
                      fontSize: 28,
                      fontWeight: 800,
                      color: '#1F2937',
                      marginBottom: 4,
                    }}
                  >
                    {vehicle.veiculo_marca} {vehicle.veiculo_modelo}
                  </h1>

                  <p style={{ fontSize: 14, color: '#64748B' }}>
                    {category} · {vehicle.veiculo_ano_modelo} ·{' '}
                    {vehicle.veiculo_cor ?? 'Cor não informada'}
                  </p>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div
                    style={{
                      fontSize: 28,
                      fontWeight: 800,
                      color: '#1E3A5F',
                    }}
                  >
                    {dailyRate !== null
                      ? fmtCurrency(dailyRate)
                      : 'Sob consulta'}
                  </div>

                  <div style={{ fontSize: 13, color: '#64748B' }}>
                    por dia
                  </div>
                </div>
              </div>

              {/* Especificações */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  border: '1px solid #E2E8F0',
                  borderRadius: 10,
                  overflow: 'hidden',
                }}
              >
                {specs.map((spec, i) => (
                  <div
                    key={spec.label}
                    style={{
                      padding: '14px 18px',
                      borderBottom:
                        i < specs.length - 2
                          ? '1px solid #E2E8F0'
                          : 'none',
                      borderRight:
                        i % 2 === 0
                          ? '1px solid #E2E8F0'
                          : 'none',
                      background: i % 4 < 2 ? '#fff' : '#FAFBFC',
                    }}
                  >
                    <div
                      style={{
                        fontSize: 11,
                        color: '#94A3B8',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        marginBottom: 3,
                      }}
                    >
                      {spec.label}
                    </div>

                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 600,
                        color: '#1F2937',
                      }}
                    >
                      {spec.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Painel de reserva */}
          <div style={{ position: 'sticky', top: 80 }}>
            <div className="card" style={{ padding: 28 }}>
              <h2
                style={{
                  fontSize: 18,
                  fontWeight: 700,
                  color: '#1F2937',
                  marginBottom: 20,
                }}
              >
                Fazer Reserva
              </h2>

              {vehicle.veiculo_status === 0 ? (
                <div style={{ textAlign: 'center', padding: '24px 0' }}>
                  <div style={{ fontSize: 40, marginBottom: 12 }}>🚫</div>
                  <h3 style={{ fontSize: 16, fontWeight: 700, color: '#1F2937', marginBottom: 8 }}>
                    Veículo indisponível
                  </h3>
                  <p style={{ fontSize: 13, color: '#64748B', lineHeight: 1.6 }}>
                    Este veículo está inativo e não pode ser reservado.
                  </p>
                  <Link to="/vehicles" className="btn-secondary" style={{ display: 'inline-block', marginTop: 20, fontSize: 13 }}>
                    Ver outros veículos
                  </Link>
                </div>
              ) : reservaCriada ? (
                <div style={{ textAlign: 'center', padding: '24px 0' }}>
                  <div style={{ fontSize: 40, marginBottom: 12 }}>✅</div>
                  <h3 style={{ fontSize: 16, fontWeight: 700, color: '#1F2937', marginBottom: 8 }}>
                    Reserva registrada
                  </h3>
                  <p style={{ fontSize: 13, color: '#64748B', lineHeight: 1.6 }}>
                    Número da reserva: {reservaCriada}. Ela aguarda confirmação da equipe.
                  </p>
                  <Link to="/vehicles" className="btn-secondary" style={{ display: 'inline-block', marginTop: 20, fontSize: 13 }}>
                    Ver outros veículos
                  </Link>
                </div>
              ) : (
                <div style={{ display: 'grid', gap: 14 }}>
                  <div>
                    <label className="form-label">Retirada</label>
                    <input
                      type="date"
                      className="form-input"
                      min={hoje}
                      value={retirada}
                      onChange={e => setRetirada(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="form-label">Devolução</label>
                    <input
                      type="date"
                      className="form-input"
                      min={retirada || hoje}
                      value={devolucao}
                      onChange={e => setDevolucao(e.target.value)}
                    />
                  </div>

                  {estimativa !== null && (
                    <p style={{ fontSize: 13, color: '#64748B', lineHeight: 1.6 }}>
                      {diasDeAluguel} {diasDeAluguel === 1 ? 'dia' : 'dias'}, estimativa de{' '}
                      {fmtCurrency(estimativa)}. O valor final é calculado pela reserva.
                    </p>
                  )}

                  {erroReserva && (
                    <p style={{ fontSize: 13, color: '#DC2626', lineHeight: 1.6 }}>{erroReserva}</p>
                  )}

                  <button
                    className="btn-primary"
                    onClick={confirmarReserva}
                    disabled={enviandoReserva}
                    style={{ width: '100%', justifyContent: 'center' }}
                  >
                    {enviandoReserva ? 'Enviando...' : 'Confirmar reserva'}
                  </button>

                  {!authApi.estaLogado() && (
                    <p style={{ fontSize: 13, color: '#64748B', textAlign: 'center' }}>
                      Você precisa <Link to="/login" style={{ color: '#0EA5E9', fontWeight: 600 }}>entrar</Link> para reservar.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .details-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
