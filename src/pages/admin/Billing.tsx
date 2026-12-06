import { useEffect, useState } from 'react';
import {
  cobrancasApi,
  type CobrancaApi,
  type PagamentoApi,
  type ItemCobrancaApi,
} from '../../services/cobrancas';
import { statusDaCobranca } from '../../services/status';
import type { BillingStatus } from '../../data/mock';
import { BillingBadge } from '../../components/Badge';
import EmptyState from '../../components/EmptyState';

const fmtCurrency = (valor: string | number | null): string => {
  if (valor === null) return '—';

  const numero = Number(valor);

  if (!Number.isFinite(numero)) return '—';

  return numero.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
};

const fmtDate = (valor: string | null): string => {
  if (!valor) return '—';

  const data = new Date(valor);

  if (Number.isNaN(data.getTime())) return '—';

  return data.toLocaleString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    dateStyle: 'short',
    timeStyle: 'short',
  });
};
export default function Billing() {
  const [list, setList] = useState<CobrancaApi[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<BillingStatus | 'all'>('all');
  const [selected, setSelected] = useState<string | null>(null);

  const [pagamentos, setPagamentos] = useState<PagamentoApi[]>([]);
  const [itens, setItens] = useState<ItemCobrancaApi[]>([]);

  const [loadingDetalhes, setLoadingDetalhes] = useState(false);
  const [erroPagamentos, setErroPagamentos] = useState<string | null>(null);
  const [erroItens, setErroItens] = useState<string | null>(null);

  async function carregarDados() {
    setLoading(true);
    setError(null);
    setSelected(null);

    try {
      const dados = await cobrancasApi.listar();
      setList(dados);
    } catch (erro) {
      setList([]);
      setError(
        erro instanceof Error
          ? erro.message
          : 'Não foi possível carregar as cobranças.'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void carregarDados();
  }, []);

  function obterStatus(status: number): BillingStatus | null {
    try {
      return statusDaCobranca(status);
    } catch {
      return null;
    }
  }

  const filtered = list.filter(b => {
    const status = obterStatus(b.cobranca_status);

    if (statusFilter !== 'all' && status !== statusFilter) {
      return false;
    }

    const termo = search.trim().toLowerCase();

    return `${b.cobranca_id} ${b.reserva_id}`
      .toLowerCase()
      .includes(termo);
  });

  const selectedBill = list.find(
    b => b.cobranca_id === selected
  );
    useEffect(() => {
    let ativo = true;

    setPagamentos([]);
    setItens([]);
    setErroPagamentos(null);
    setErroItens(null);
    setLoadingDetalhes(false);

    if (!selected) return;

    const cobrancaId = selected;

    async function carregarDetalhes() {
      setLoadingDetalhes(true);

      const [resultadoPagamentos, resultadoItens] =
        await Promise.allSettled([
          cobrancasApi.listarPagamentosPorCobranca(cobrancaId),
          cobrancasApi.listarItensPorCobranca(cobrancaId),
        ]);

      if (!ativo) return;

      if (resultadoPagamentos.status === 'fulfilled') {
        setPagamentos(resultadoPagamentos.value);
      } else {
        setErroPagamentos(
          'Não foi possível carregar os pagamentos.'
        );
      }

      if (resultadoItens.status === 'fulfilled') {
        setItens(resultadoItens.value);
      } else {
        setErroItens(
          'Não foi possível carregar os itens da cobrança.'
        );
      }

      setLoadingDetalhes(false);
    }

    void carregarDetalhes();

    return () => {
      ativo = false;
    };
  }, [selected]);

  const totalGeral = list.reduce(
    (soma, b) => soma + Math.round(Number(b.cobranca_valor_total) * 100),
    0
  ) / 100;

  const totalPending = list
    .filter(b => b.cobranca_status === 0)
    .reduce(
      (soma, b) => soma + Math.round(Number(b.cobranca_valor_total) * 100),
      0
    ) / 100;

  const totalPaid = list
    .filter(b => b.cobranca_status === 1)
    .reduce(
      (soma, b) => soma + Math.round(Number(b.cobranca_valor_total) * 100),
      0
    ) / 100;

  const stats = [
    {
      label: 'Total de cobranças',
      value: String(list.length),
      color: '#1E3A5F',
    },
    {
      label: 'Valor total das cobranças',
      value: fmtCurrency(totalGeral),
      color: '#1E3A5F',
    },
    {
      label: 'Valor das cobranças pendentes',
      value: fmtCurrency(totalPending),
      color: '#B45309',
    },
    {
      label: 'Valor das cobranças pagas',
      value: fmtCurrency(totalPaid),
      color: '#15803D',
    },
  ];

  return (
    <div style={{ padding: '32px 32px 64px' }}>
            <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 12,
        marginBottom: 28
      }}>
        <div>
          <h1 style={{
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontSize: 26,
            fontWeight: 800,
            color: '#1F2937',
            marginBottom: 4
          }}>
            Gestão de Cobranças
          </h1>

          <p style={{ fontSize: 14, color: '#64748B' }}>
            Controle financeiro das locações
          </p>
        </div>

        <button
          className="btn-secondary"
          onClick={() => void carregarDados()}
          disabled={loading}
        >
          {loading ? 'Carregando...' : 'Atualizar'}
        </button>
      </div>

           {/* Stats */}
      <div
        className="billing-stats"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 16,
          marginBottom: 12
        }}
      >
        {stats.map(s => (
          <div
            key={s.label}
            className="stat-card"
            style={{ padding: 20 }}
          >
            <div style={{
              fontFamily: "'Plus Jakarta Sans'",
              fontSize: 22,
              fontWeight: 800,
              color: s.color,
              marginBottom: 4
            }}>
              {loading || error ? '—' : s.value}
            </div>

            <div style={{
              fontSize: 13,
              color: '#64748B',
              fontWeight: 500
            }}>
              {s.label}
            </div>
          </div>
        ))}
      </div>

      <p style={{
        fontSize: 12,
        color: '#64748B',
        marginBottom: 24
      }}>
        Indicadores referentes às cobranças não excluídas.
        Os valores pendentes não descontam pagamentos parciais.
      </p>

            {/* Filters */}
      <div className="card" style={{
        padding: 20,
        marginBottom: 24
      }}>
        <div style={{
          display: 'flex',
          gap: 12,
          flexWrap: 'wrap',
          alignItems: 'center'
        }}>
          <div style={{
            flex: 1,
            minWidth: 200,
            position: 'relative'
          }}>
            <input
              className="form-input"
              placeholder="Buscar por ID da cobrança ou reserva..."
              aria-label="Buscar cobrança ou reserva"
              value={search}
              onChange={e => setSearch(e.target.value)}
              disabled={loading || !!error}
            />
          </div>

          <select
            className="form-input"
            aria-label="Filtrar por status"
            value={statusFilter}
            onChange={e =>
              setStatusFilter(
                e.target.value as typeof statusFilter
              )
            }
            disabled={loading || !!error}
            style={{
              cursor: 'pointer',
              width: 'auto'
            }}
          >
            <option value="all">Todos os status</option>
            <option value="pending">Pendente</option>
            <option value="paid">Paga</option>
          </select>
        </div>
      </div>

            {/* Table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 32, textAlign: 'center' }}>
            Carregando cobranças...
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
            icon="💰"
            title="Nenhuma cobrança encontrada"
            description={
              list.length === 0
                ? 'Não existem cobranças disponíveis.'
                : 'Tente ajustar os filtros.'
            }
          />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse'
            }}>
              <thead>
                <tr style={{
                  background: '#F8FAFC',
                  borderBottom: '1px solid #E2E8F0'
                }}>
                  {[
                    'ID',
                    'Reserva',
                    'Valor base',
                    'Adicionais',
                    'Desconto',
                    'Total',
                    'Status',
                    'Ações'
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
                        letterSpacing: '0.04em'
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {filtered.map((b, i) => {
                  const status = obterStatus(b.cobranca_status);

                  return (
                    <tr
                      key={b.cobranca_id}
                      className="table-row"
                      style={{
                        borderBottom:
                          i < filtered.length - 1
                            ? '1px solid #F1F5F9'
                            : 'none'
                      }}
                    >
                      <td style={{ padding: '14px 16px' }}>
                        <button
                          onClick={() => setSelected(b.cobranca_id)}
                          style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            fontWeight: 800,
                            fontSize: 13,
                            color: '#0EA5E9'
                          }}
                        >
                          #{b.cobranca_id}
                        </button>
                      </td>

                      <td style={{
                        padding: '14px 16px',
                        fontSize: 13,
                        fontWeight: 600,
                        color: '#374151'
                      }}>
                        #{b.reserva_id}
                      </td>

                      <td style={{
                        padding: '14px 16px',
                        fontSize: 13,
                        color: '#374151'
                      }}>
                        {fmtCurrency(b.cobranca_valor_base)}
                      </td>

                      <td style={{
                        padding: '14px 16px',
                        fontSize: 13,
                        color: '#374151'
                      }}>
                        {fmtCurrency(b.cobranca_valor_adicional)}
                      </td>

                      <td style={{
                        padding: '14px 16px',
                        fontSize: 13,
                        color: '#15803D'
                      }}>
                        {fmtCurrency(b.cobranca_valor_desconto)}
                      </td>

                      <td style={{
                        padding: '14px 16px',
                        fontSize: 14,
                        fontWeight: 800,
                        color: '#1E3A5F'
                      }}>
                        {fmtCurrency(b.cobranca_valor_total)}
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        {status ? (
                          <BillingBadge status={status} />
                        ) : (
                          <span style={{
                            fontSize: 12,
                            color: '#64748B'
                          }}>
                            Desconhecido ({b.cobranca_status})
                          </span>
                        )}
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <button
                          onClick={() => setSelected(b.cobranca_id)}
                          style={{
                            padding: '5px 10px',
                            border: '1px solid #E2E8F0',
                            background: '#fff',
                            borderRadius: 6,
                            cursor: 'pointer',
                            fontSize: 12,
                            fontWeight: 500,
                            color: '#374151'
                          }}
                        >
                          Detalhes
                        </button>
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
      {selectedBill && (
        <div style={{
          position: 'fixed',
          inset: 0,
          zIndex: 500,
          display: 'flex',
          justifyContent: 'flex-end'
        }}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(15,23,42,0.4)',
              backdropFilter: 'blur(2px)'
            }}
            onClick={() => setSelected(null)}
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="billing-detail-title"
            className="slide-in"
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: 460,
              background: '#fff',
              height: '100vh',
              overflow: 'auto',
              padding: 32,
              boxShadow: '-8px 0 32px rgba(0,0,0,0.12)'
            }}
          >
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 24
            }}>
              <h2
                id="billing-detail-title"
                style={{
                  fontFamily: "'Plus Jakarta Sans'",
                  fontSize: 20,
                  fontWeight: 800,
                  color: '#1F2937'
                }}
              >
                Cobrança #{selectedBill.cobranca_id}
              </h2>

              <button
                aria-label="Fechar detalhes"
                onClick={() => setSelected(null)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#64748B',
                  fontSize: 24
                }}
              >
                ×
              </button>
            </div>

            <div style={{ marginBottom: 24 }}>
              {(() => {
                const status = obterStatus(
                  selectedBill.cobranca_status
                );

                return status ? (
                  <BillingBadge status={status} />
                ) : (
                  <span>
                    Status desconhecido ({selectedBill.cobranca_status})
                  </span>
                );
              })()}
            </div>

            {/* Informações gerais */}
            <section style={{ marginBottom: 24 }}>
              <h3 style={{
                fontSize: 12,
                fontWeight: 700,
                color: '#64748B',
                textTransform: 'uppercase',
                marginBottom: 12
              }}>
                Informações gerais
              </h3>

              {[
                {
                  label: 'Reserva vinculada',
                  value: `#${selectedBill.reserva_id}`
                },
                {
                  label: 'Criada em',
                  value: fmtDate(selectedBill.cobranca_criado)
                },
                {
                  label: 'Atualizada em',
                  value: fmtDate(selectedBill.cobranca_atualizado)
                }
              ].map(item => (
                <div
                  key={item.label}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 12,
                    padding: '10px 0',
                    fontSize: 13,
                    borderBottom: '1px solid #F1F5F9'
                  }}
                >
                  <span style={{ color: '#64748B' }}>
                    {item.label}
                  </span>

                  <strong style={{ color: '#374151' }}>
                    {item.value}
                  </strong>
                </div>
              ))}
            </section>

            {/* Composição financeira */}
            <section style={{ marginBottom: 24 }}>
              <h3 style={{
                fontSize: 12,
                fontWeight: 700,
                color: '#64748B',
                textTransform: 'uppercase',
                marginBottom: 12
              }}>
                Composição da cobrança
              </h3>

              <div style={{
                border: '1px solid #E2E8F0',
                borderRadius: 10,
                overflow: 'hidden'
              }}>
                {[
                  {
                    label: 'Valor base',
                    value: selectedBill.cobranca_valor_base,
                    color: '#374151'
                  },
                  {
                    label: 'Adicionais',
                    value: selectedBill.cobranca_valor_adicional,
                    color: '#374151'
                  },
                  {
                    label: 'Descontos',
                    value: selectedBill.cobranca_valor_desconto,
                    color: '#15803D'
                  }
                ].map(item => (
                  <div
                    key={item.label}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '12px 16px',
                      borderBottom: '1px solid #F1F5F9',
                      fontSize: 13
                    }}
                  >
                    <span>{item.label}</span>

                    <strong style={{ color: item.color }}>
                      {fmtCurrency(item.value)}
                    </strong>
                  </div>
                ))}

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '14px 16px',
                  background: '#F8FAFC',
                  fontWeight: 800,
                  color: '#1E3A5F'
                }}>
                  <span>TOTAL</span>

                  <span>
                    {fmtCurrency(selectedBill.cobranca_valor_total)}
                  </span>
                </div>
              </div>
            </section>

            {/* Pagamentos */}
            <section style={{ marginBottom: 24 }}>
              <h3 style={{
                fontSize: 12,
                fontWeight: 700,
                color: '#64748B',
                textTransform: 'uppercase',
                marginBottom: 12
              }}>
                Pagamentos registrados
              </h3>

              {loadingDetalhes ? (
                <p>Carregando pagamentos...</p>
              ) : erroPagamentos ? (
                <p style={{ color: '#DC2626', fontSize: 13 }}>
                  {erroPagamentos}
                </p>
              ) : pagamentos.length === 0 ? (
                <p style={{ color: '#64748B', fontSize: 13 }}>
                  Nenhum pagamento encontrado.
                </p>
              ) : (
                pagamentos.map(p => (
                  <div
                    key={p.pagamento_id}
                    style={{
                      border: '1px solid #E2E8F0',
                      borderRadius: 10,
                      padding: 14,
                      marginBottom: 10,
                      fontSize: 13,
                      lineHeight: 1.8
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 12,
                      marginBottom: 8
                    }}>
                      <strong>
                        Pagamento #{p.pagamento_id}
                      </strong>

                      <strong style={{ color: '#1E3A5F' }}>
                        {fmtCurrency(p.pagamento_valor)}
                      </strong>
                    </div>

                    <div>
                      Usuário: {p.usuario_id ?? '—'}
                    </div>

                    <div>
                      Forma (código): {p.pagamento_forma ?? '—'}
                    </div>

                    <div>
                      Status (código): {p.pagamento_status ?? '—'}
                    </div>

                    <div>
                      Pago em: {fmtDate(p.pagamento_pago_em)}
                    </div>

                    <div>
                      Registrado em: {fmtDate(p.pagamento_criado)}
                    </div>
                  </div>
                ))
              )}
            </section>

            {/* Itens da cobrança */}
            <section style={{ marginBottom: 24 }}>
              <h3 style={{
                fontSize: 12,
                fontWeight: 700,
                color: '#64748B',
                textTransform: 'uppercase',
                marginBottom: 12
              }}>
                Itens da cobrança
              </h3>

              {loadingDetalhes ? (
                <p>Carregando itens...</p>
              ) : erroItens ? (
                <p style={{ color: '#DC2626', fontSize: 13 }}>
                  {erroItens}
                </p>
              ) : itens.length === 0 ? (
                <p style={{ color: '#64748B', fontSize: 13 }}>
                  Nenhum item encontrado.
                </p>
              ) : (
                itens.map(item => (
                  <div
                    key={item.item_cobranca_id}
                    style={{
                      border: '1px solid #E2E8F0',
                      borderRadius: 10,
                      padding: 14,
                      marginBottom: 10,
                      fontSize: 13,
                      lineHeight: 1.8
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 12,
                      marginBottom: 8
                    }}>
                      <strong>
                        Item #{item.item_cobranca_id}
                      </strong>

                      <strong style={{ color: '#1E3A5F' }}>
                        {fmtCurrency(item.item_cobranca_valor_total)}
                      </strong>
                    </div>

                    <div>
                      Descrição: {item.item_cobranca_descricao ?? '—'}
                    </div>

                    <div>
                      Tipo (código): {item.item_cobranca_tipo}
                    </div>

                    <div>
                      Quantidade: {item.item_cobranca_quantidade ?? '—'}
                    </div>

                    <div>
                      Valor unitário: {
                        fmtCurrency(item.item_cobranca_valor_unitario)
                      }
                    </div>

                    <div>
                      Status (código): {item.item_cobranca_status ?? '—'}
                    </div>

                    <div>
                      Criado em: {fmtDate(item.item_cobranca_criado)}
                    </div>
                  </div>
                ))
              )}

              <p style={{
                fontSize: 12,
                color: '#64748B',
                marginTop: 12
              }}>
                Os itens são apresentados separadamente.
                O total da cobrança é fornecido pelo backend.
              </p>
            </section>

            <button
              className="btn-secondary"
              onClick={() => setSelected(null)}
              style={{
                width: '100%',
                justifyContent: 'center'
              }}
            >
              Fechar
            </button>
          </div>
        </div>
      )}



      <style>{`
        @media (max-width: 640px) { .billing-stats { grid-template-columns: repeat(2, 1fr) !important; } }
      `}</style>
    </div>
  );
}
