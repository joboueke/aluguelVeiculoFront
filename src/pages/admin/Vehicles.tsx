
import { useEffect, useState } from 'react';
import { veiculosApi } from '../../services/veiculos';
import type {
  VeiculoApi,
  CategoriaApi,
  CriarVeiculoDto,
  CriarCategoriaDto,
} from '../../services/veiculos';
import EmptyState from '../../components/EmptyState';
import Pagination from '../../components/Pagination';

const emptyForm = {
  categoria: '',
  placa: '',
  marca: '',
  modelo: '',
  anoFabricacao: '',
  anoModelo: '',
  cor: '',
  quilometragem: '0',
};
const emptyCategoryForm = {
  nome: '',
  descricao: '',
  valorDiaria: '',
  ativo: true,
};

function fmtCurrency(value: string | undefined) {
  if (!value?.trim()) return 'Não informada';

  const numero = Number(value);

  if (!Number.isFinite(numero)) return 'Não informada';

  return numero.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

function statusVeiculo(status: number) {
  if (status === 0) {
    return {
      label: 'Inativo',
      color: '#DC2626',
      background: '#FEE2E2',
    };
  }

  return {
    label: `Status ${status}`,
    color: '#64748B',
    background: '#F1F5F9',
  };
}

export default function Vehicles() {
  const [list, setList] = useState<VeiculoApi[]>([]);
  const [categories, setCategories] = useState<CategoriaApi[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);

  // Atualização de quilometragem
  const [selectedVehicle, setSelectedVehicle] =
    useState<VeiculoApi | null>(null);

  const [newMileage, setNewMileage] = useState('');
  const [savingMileage, setSavingMileage] = useState(false);
  const [actionError, setActionError] = useState('');
  // Desativação de veículo
const [vehicleToDeactivate, setVehicleToDeactivate] =
  useState<VeiculoApi | null>(null);

const [deactivatingVehicle, setDeactivatingVehicle] =
  useState(false);

const [deactivationError, setDeactivationError] =
  useState('');

  // Cadastro de veículo
  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState({ ...emptyForm });
  const [savingVehicle, setSavingVehicle] = useState(false);
  const [formError, setFormError] = useState('');
  // Cadastro de categoria
const [showCategoryModal, setShowCategoryModal] = useState(false);

const [categoryForm, setCategoryForm] = useState({
  ...emptyCategoryForm,
});

const [savingCategory, setSavingCategory] = useState(false);

const [categoryFormError, setCategoryFormError] = useState('');

  const perPage = 6;

  const activeCategories = categories.filter(
    c => c.categoria_veiculo_ativo === true
  );

  async function carregarDados() {
    setLoading(true);
    setError('');

    try {
      const [veiculos, categorias] = await Promise.all([
        veiculosApi.listar(),
        veiculosApi.listarCategorias(),
      ]);

      setList(veiculos);
      setCategories(categorias);
      setPage(1);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível carregar os veículos.'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void carregarDados();
  }, []);

  function buscarCategoria(id: string) {
    return categories.find(
      c => c.categoria_veiculo_id === id
    );
  }

  function abrirCadastro() {
    setForm({ ...emptyForm });
    setFormError('');
    setSuccess('');
    setShowAddModal(true);
  }

  function atualizarCampo(
    campo: keyof typeof emptyForm,
    valor: string
  ) {
    setForm(anterior => ({
      ...anterior,
      [campo]: valor,
    }));
  }

  async function cadastrarVeiculo() {
    if (savingVehicle) return;

    setFormError('');

    const placa = form.placa.trim().toUpperCase();
    const marca = form.marca.trim();
    const modelo = form.modelo.trim();
    const cor = form.cor.trim();

    const anoFabricacao = Number(form.anoFabricacao);
    const anoModelo = Number(form.anoModelo);
    const quilometragem = Number(form.quilometragem);

    if (
      !activeCategories.some(
        c => c.categoria_veiculo_id === form.categoria
      )
    ) {
      setFormError('Selecione uma categoria ativa.');
      return;
    }

    if (!placa || !marca || !modelo) {
      setFormError('Preencha a placa, a marca e o modelo.');
      return;
    }

    if (
      placa.length > 10 ||
      marca.length > 60 ||
      modelo.length > 80 ||
      cor.length > 45
    ) {
      setFormError(
        'Um ou mais campos excedem o tamanho permitido.'
      );
      return;
    }

    if (
      !form.anoFabricacao.trim() ||
      !form.anoModelo.trim() ||
      !Number.isInteger(anoFabricacao) ||
      !Number.isInteger(anoModelo) ||
      anoFabricacao < 1900 ||
      anoFabricacao > 2100 ||
      anoModelo < 1900 ||
      anoModelo > 2100
    ) {
      setFormError(
        'Informe anos válidos entre 1900 e 2100.'
      );
      return;
    }

    if (
      !form.quilometragem.trim() ||
      !Number.isSafeInteger(quilometragem) ||
      quilometragem < 0 ||
      quilometragem > 2147483647
    ) {
      setFormError(
        'Informe uma quilometragem inteira válida e não negativa.'
      );
      return;
    }

    const dados: CriarVeiculoDto = {
      categoria_veiculo_id: form.categoria,
      veiculo_placa: placa,
      veiculo_marca: marca,
      veiculo_modelo: modelo,
      veiculo_ano_fabricacao: anoFabricacao,
      veiculo_ano_modelo: anoModelo,
      veiculo_cor: cor || undefined,
      veiculo_quilometragem: quilometragem,

      // Na Frota, 0 é inativo. O 1 para disponível ainda precisa ser confirmado com o time da Frota.
      veiculo_status: 1,
    };

    setSavingVehicle(true);

    try {
      await veiculosApi.cadastrar(dados);

      setShowAddModal(false);
      setForm({ ...emptyForm });

      setSearch('');
      setCategory('all');
      setStatus('all');

      setSuccess(
        'Veículo cadastrado com sucesso como inativo.'
      );

      await carregarDados();
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Não foi possível cadastrar o veículo.'
      );
    } finally {
      setSavingVehicle(false);
    }
  }
function abrirCadastroCategoria() {
  setCategoryForm({ ...emptyCategoryForm });
  setCategoryFormError('');
  setSuccess('');
  setShowCategoryModal(true);
}

async function cadastrarCategoria() {
  if (savingCategory) return;

  setCategoryFormError('');

  const nome = categoryForm.nome.trim();
  const descricao = categoryForm.descricao.trim();

  const valorDiaria = categoryForm.valorDiaria
    .trim()
    .replace(',', '.');

  if (!nome || nome.length > 100) {
    setCategoryFormError(
      'Informe um nome válido de até 100 caracteres.'
    );
    return;
  }

  if (descricao.length > 255) {
    setCategoryFormError(
      'A descrição deve possuir até 255 caracteres.'
    );
    return;
  }

  if (!/^\d{1,8}(\.\d{1,2})?$/.test(valorDiaria)) {
    setCategoryFormError(
      'Informe um valor de diária válido, com até duas casas decimais.'
    );
    return;
  }

  const dados: CriarCategoriaDto = {
    categoria_veiculo_nome: nome,
    categoria_veiculo_descricao: descricao || undefined,
    categoria_veiculo_valor_diaria: valorDiaria,
    categoria_veiculo_ativo: categoryForm.ativo,
  };

  setSavingCategory(true);

  try {
    await veiculosApi.cadastrarCategoria(dados);

    setShowCategoryModal(false);
    setCategoryForm({ ...emptyCategoryForm });

    setSuccess('Categoria cadastrada com sucesso.');

    await carregarDados();
  } catch (err) {
    setCategoryFormError(
      err instanceof Error
        ? err.message
        : 'Não foi possível cadastrar a categoria.'
    );
  } finally {
    setSavingCategory(false);
  }
}
  async function salvarQuilometragem() {
    if (!selectedVehicle || savingMileage) return;

    const quilometragem = Number(newMileage);

    if (
      !newMileage.trim() ||
      !Number.isSafeInteger(quilometragem) ||
      quilometragem > 2147483647 ||
      quilometragem < selectedVehicle.veiculo_quilometragem
    ) {
      setActionError(
        'Informe uma quilometragem inteira válida, igual ou superior à atual.'
      );
      return;
    }

    setSavingMileage(true);
    setActionError('');
    setSuccess('');

    try {
      await veiculosApi.atualizarQuilometragem(
        selectedVehicle.veiculo_id,
        {
          veiculo_quilometragem: quilometragem,
        }
      );

      setSelectedVehicle(null);
      setNewMileage('');
      setSuccess('Quilometragem atualizada com sucesso.');

      await carregarDados();
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Não foi possível atualizar a quilometragem.'
      );
    } finally {
      setSavingMileage(false);
    }
  }
function abrirDesativacao(veiculo: VeiculoApi) {
  if (veiculo.veiculo_status === 0) return;

  setVehicleToDeactivate(veiculo);
  setDeactivationError('');
  setSuccess('');
}

async function desativarVeiculo() {
  if (!vehicleToDeactivate || deactivatingVehicle) return;

  if (vehicleToDeactivate.veiculo_status === 0) {
    setDeactivationError('Este veículo já está inativo.');
    return;
  }

  setDeactivatingVehicle(true);
  setDeactivationError('');
  setSuccess('');

  try {
    await veiculosApi.desativar(
      vehicleToDeactivate.veiculo_id
    );

    setVehicleToDeactivate(null);

    setSuccess('Veículo desativado com sucesso.');

    await carregarDados();
  } catch (err) {
    setDeactivationError(
      err instanceof Error
        ? err.message
        : 'Não foi possível desativar o veículo.'
    );
  } finally {
    setDeactivatingVehicle(false);
  }
}
  const statusDisponiveis = [
    ...new Set(list.map(v => v.veiculo_status)),
  ].sort((a, b) => a - b);

  const filtered = list.filter(v => {
    const texto =
      `${v.veiculo_marca} ${v.veiculo_modelo} ${v.veiculo_placa}`
        .toLowerCase();

    if (
      search.trim() &&
      !texto.includes(search.trim().toLowerCase())
    ) {
      return false;
    }

    if (
      category !== 'all' &&
      v.categoria_veiculo_id !== category
    ) {
      return false;
    }

    if (
      status !== 'all' &&
      String(v.veiculo_status) !== status
    ) {
      return false;
    }

    return true;
  });

  const paginated = filtered.slice(
    (page - 1) * perPage,
    page * perPage
  );

  const stats = [
    {
      label: 'Total de veículos',
      value: list.length,
      color: '#1E3A5F',
    },
    {
      label: 'Veículos inativos',
      value: list.filter(v => v.veiculo_status === 0).length,
      color: '#DC2626',
    },
    {
      label: 'Outros status',
      value: list.filter(v => v.veiculo_status !== 0).length,
      color: '#0EA5E9',
    },
    {
      label: 'Categorias cadastradas',
      value: categories.length,
      color: '#16A34A',
    },
  ];

  const cellStyle = {
    padding: '14px 16px',
    fontSize: 13,
    color: '#374151',
  };

  function renderField(
    label: string,
    field: keyof typeof emptyForm,
    type = 'text',
    maxLength?: number
  ) {
    return (
      <div>
        <label className="form-label" htmlFor={`vehicle-${field}`}>
          {label}
        </label>

        <input
          id={`vehicle-${field}`}
          className="form-input"
          type={type}
          value={form[field]}
          maxLength={maxLength}
          disabled={savingVehicle}
          onChange={e =>
            atualizarCampo(field, e.target.value)
          }
        />
      </div>
    );
  }

  return (
    <div style={{ padding: '32px 32px 64px' }}>

      {/* Cabeçalho */}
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
            Gestão de Veículos
          </h1>

          <p style={{ fontSize: 14, color: '#64748B' }}>
            Gerencie a frota de veículos cadastrados
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <button
            className="btn-secondary"
            onClick={() => void carregarDados()}
            disabled={loading}
          >
            Atualizar lista
          </button>

<button
  className="btn-secondary"
  onClick={abrirCadastroCategoria}
  disabled={loading || !!error || savingCategory}
>
  + Cadastrar categoria
</button>
          <button
            className="btn-primary"
            onClick={abrirCadastro}
            disabled={
              loading ||
              !!error ||
              activeCategories.length === 0
            }
          >
            + Cadastrar veículo
          </button>
        </div>
      </div>

      {/* Mensagem de sucesso */}
      {success && (
        <div
          role="status"
          style={{
            background: '#DCFCE7',
            color: '#166534',
            padding: 16,
            borderRadius: 8,
            marginBottom: 20,
          }}
        >
          {success}
        </div>
      )}

      {loading ? (
        <div
          className="card"
          style={{ padding: 40, textAlign: 'center' }}
        >
          Carregando veículos...
        </div>
      ) : error ? (
        <div
          className="card"
          style={{ padding: 32, textAlign: 'center' }}
        >
          <h2
            style={{ color: '#DC2626', marginBottom: 12 }}
          >
            Erro ao carregar a frota
          </h2>

          <p
            style={{ color: '#64748B', marginBottom: 20 }}
          >
            {error}
          </p>

          <button
            className="btn-primary"
            onClick={() => void carregarDados()}
          >
            Tentar novamente
          </button>
        </div>
      ) : (
        <>
          {/* Indicadores */}
          <div
            className="vehicle-stats"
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
                    fontSize: 30,
                    fontWeight: 800,
                    color: s.color,
                  }}
                >
                  {s.value}
                </div>

                <div
                  style={{ fontSize: 13, color: '#64748B' }}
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
              <input
                className="form-input"
                placeholder="Buscar por marca, modelo ou placa..."
                aria-label="Buscar veículos"
                value={search}
                onChange={e => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                style={{ flex: 1, minWidth: 200 }}
              />

              <select
                className="form-input"
                aria-label="Filtrar categoria"
                value={category}
                onChange={e => {
                  setCategory(e.target.value);
                  setPage(1);
                }}
                style={{ width: 'auto' }}
              >
                <option value="all">
                  Todas as categorias
                </option>

                {categories.map(c => (
                  <option
                    key={c.categoria_veiculo_id}
                    value={c.categoria_veiculo_id}
                  >
                    {c.categoria_veiculo_nome}
                  </option>
                ))}
              </select>

              <select
                className="form-input"
                aria-label="Filtrar status"
                value={status}
                onChange={e => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
                style={{ width: 'auto' }}
              >
                <option value="all">
                  Todos os status
                </option>

                {statusDisponiveis.map(s => (
                  <option key={s} value={String(s)}>
                    {statusVeiculo(s).label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Tabela */}
          <div
            className="card"
            style={{ overflow: 'hidden' }}
          >
            {paginated.length === 0 ? (
              <EmptyState
                icon="🚗"
                title="Nenhum veículo encontrado"
                description="Tente ajustar os filtros de busca."
              />
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table
                  style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                  }}
                >
                  <thead>
                    <tr
                      style={{
                        background: '#F8FAFC',
                        borderBottom: '1px solid #E2E8F0',
                      }}
                    >
                      {[
                        'Veículo',
                        'Placa',
                        'Categoria',
                        'Ano',
                        'Km',
                        'Diária',
                        'Status',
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
                          }}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {paginated.map(v => {
                      const categoria = buscarCategoria(
                        v.categoria_veiculo_id
                      );

                      const situacao = statusVeiculo(
                        v.veiculo_status
                      );

                      return (
                        <tr
                          key={v.veiculo_id}
                          className="table-row"
                          style={{
                            borderBottom: '1px solid #F1F5F9',
                          }}
                        >
                          <td style={cellStyle}>
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 10,
                              }}
                            >
                              <span
                                style={{
                                  fontSize: 24,
                                  background: '#F1F5F9',
                                  borderRadius: 8,
                                  padding: 8,
                                }}
                              >
                                🚗
                              </span>

                              <div>
                                <div
                                  style={{
                                    fontWeight: 700,
                                    fontSize: 14,
                                    color: '#1F2937',
                                  }}
                                >
                                  {v.veiculo_marca}{' '}
                                  {v.veiculo_modelo}
                                </div>

                                <div
                                  style={{
                                    fontSize: 12,
                                    color: '#94A3B8',
                                  }}
                                >
                                  {v.veiculo_cor ||
                                    'Cor não informada'}
                                </div>
                              </div>
                            </div>
                          </td>

                          <td style={cellStyle}>
                            <span
                              style={{
                                fontFamily: 'monospace',
                                fontWeight: 600,
                                background: '#F1F5F9',
                                padding: '3px 8px',
                                borderRadius: 4,
                              }}
                            >
                              {v.veiculo_placa}
                            </span>
                          </td>

                          <td style={cellStyle}>
                            {categoria?.categoria_veiculo_nome ||
                              'Não identificada'}
                          </td>

                          <td style={cellStyle}>
                            {v.veiculo_ano_fabricacao}/
                            {v.veiculo_ano_modelo}
                          </td>

                          <td style={cellStyle}>
                            {v.veiculo_quilometragem.toLocaleString(
                              'pt-BR'
                            )}{' '}
                            km
                          </td>

                          <td
                            style={{
                              ...cellStyle,
                              fontWeight: 700,
                            }}
                          >
                            {fmtCurrency(
                              categoria?.categoria_veiculo_valor_diaria
                            )}
                          </td>

                          <td style={cellStyle}>
                            <span
                              style={{
                                padding: '4px 10px',
                                borderRadius: 20,
                                fontSize: 12,
                                fontWeight: 600,
                                color: situacao.color,
                                background: situacao.background,
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {situacao.label}
                            </span>
                          </td>

                          <td style={cellStyle}>
  <div
    style={{
      display: 'flex',
      gap: 8,
      flexWrap: 'wrap',
    }}
  >
    <button
      className="btn-secondary"
      style={{ fontSize: 12 }}
      onClick={() => {
        setSelectedVehicle(v);
        setNewMileage(
          String(v.veiculo_quilometragem)
        );
        setActionError('');
        setSuccess('');
      }}
    >
      Atualizar km
    </button>

    <button
      className="btn-secondary"
      disabled={
        v.veiculo_status === 0 ||
        deactivatingVehicle
      }
      onClick={() => abrirDesativacao(v)}
      title={
        v.veiculo_status === 0
          ? 'Este veículo já está inativo'
          : 'Desativar veículo'
      }
      style={{
        fontSize: 12,
        color:
          v.veiculo_status === 0
            ? '#94A3B8'
            : '#DC2626',
        borderColor:
          v.veiculo_status === 0
            ? '#E2E8F0'
            : '#FECACA',
        opacity: v.veiculo_status === 0 ? 0.6 : 1,
        cursor:
          v.veiculo_status === 0
            ? 'not-allowed'
            : 'pointer',
      }}
    >
      Desativar
    </button>
  </div>
</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <div style={{ padding: '0 16px' }}>
              <Pagination
                page={page}
                total={filtered.length}
                perPage={perPage}
                onChange={setPage}
              />
            </div>
          </div>
        </>
      )}
{/* Modal de cadastro de categoria */}
{showCategoryModal && (
  <div className="vehicle-modal-overlay">
    <div
      className="card vehicle-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-category-title"
      style={{ maxWidth: 500 }}
    >
      <h2
        id="add-category-title"
        style={{
          fontSize: 20,
          fontWeight: 800,
          color: '#1F2937',
          marginBottom: 20,
        }}
      >
        Cadastrar categoria
      </h2>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        <div>
          <label
            className="form-label"
            htmlFor="category-name"
          >
            Nome da categoria *
          </label>

          <input
            id="category-name"
            className="form-input"
            type="text"
            placeholder="Ex.: Hatch"
            maxLength={100}
            value={categoryForm.nome}
            disabled={savingCategory}
            onChange={e =>
              setCategoryForm(anterior => ({
                ...anterior,
                nome: e.target.value,
              }))
            }
          />
        </div>

        <div>
          <label
            className="form-label"
            htmlFor="category-description"
          >
            Descrição
          </label>

          <textarea
            id="category-description"
            className="form-input"
            placeholder="Descreva a categoria de veículos"
            maxLength={255}
            rows={4}
            value={categoryForm.descricao}
            disabled={savingCategory}
            onChange={e =>
              setCategoryForm(anterior => ({
                ...anterior,
                descricao: e.target.value,
              }))
            }
            style={{ resize: 'vertical' }}
          />

          <p
            style={{
              fontSize: 12,
              color: '#94A3B8',
              textAlign: 'right',
              marginTop: 4,
            }}
          >
            {categoryForm.descricao.length}/255
          </p>
        </div>

        <div>
          <label
            className="form-label"
            htmlFor="category-daily-rate"
          >
            Valor da diária (R$) *
          </label>

          <input
            id="category-daily-rate"
            className="form-input"
            type="text"
            inputMode="decimal"
            placeholder="Ex.: 150,00"
            maxLength={11}
            value={categoryForm.valorDiaria}
            disabled={savingCategory}
            onChange={e =>
              setCategoryForm(anterior => ({
                ...anterior,
                valorDiaria: e.target.value,
              }))
            }
          />

          <p
            style={{
              fontSize: 12,
              color: '#64748B',
              marginTop: 4,
            }}
          >
            Informe o valor com até duas casas decimais.
          </p>
        </div>

        <label
          htmlFor="category-active"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            fontSize: 14,
            color: '#374151',
            cursor: 'pointer',
          }}
        >
          <input
            id="category-active"
            type="checkbox"
            checked={categoryForm.ativo}
            disabled={savingCategory}
            onChange={e =>
              setCategoryForm(anterior => ({
                ...anterior,
                ativo: e.target.checked,
              }))
            }
            style={{
              width: 18,
              height: 18,
              accentColor: '#2563EB',
            }}
          />

          Categoria ativa
        </label>

        <p
          style={{
            fontSize: 12,
            color: '#64748B',
          }}
        >
          Apenas categorias ativas poderão ser selecionadas
          no formulário de cadastro de veículos.
        </p>
      </div>

      {categoryFormError && (
        <p
          role="alert"
          style={{
            color: '#DC2626',
            fontSize: 13,
            marginTop: 16,
          }}
        >
          {categoryFormError}
        </p>
      )}

      <div className="vehicle-modal-actions">
        <button
          className="btn-secondary"
          disabled={savingCategory}
          onClick={() => {
            setShowCategoryModal(false);
            setCategoryFormError('');
            setCategoryForm({ ...emptyCategoryForm });
          }}
        >
          Cancelar
        </button>

        <button
          className="btn-primary"
          disabled={savingCategory}
          onClick={() => void cadastrarCategoria()}
        >
          {savingCategory
            ? 'Cadastrando...'
            : 'Cadastrar categoria'}
        </button>
      </div>
    </div>
  </div>
)}
      {/* Modal de cadastro de veículo */}
      {showAddModal && (
        <div className="vehicle-modal-overlay">
          <div
            className="card vehicle-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-vehicle-title"
            style={{ maxWidth: 640 }}
          >
            <h2
              id="add-vehicle-title"
              style={{
                fontSize: 20,
                fontWeight: 800,
                color: '#1F2937',
                marginBottom: 20,
              }}
            >
              Cadastrar veículo
            </h2>

            <div className="vehicle-form-grid">
              {renderField('Placa', 'placa', 'text', 10)}
              {renderField('Marca', 'marca', 'text', 60)}
              {renderField('Modelo', 'modelo', 'text', 80)}
              {renderField('Cor', 'cor', 'text', 45)}

              <div>
                <label
                  className="form-label"
                  htmlFor="vehicle-category"
                >
                  Categoria
                </label>

                <select
                  id="vehicle-category"
                  className="form-input"
                  value={form.categoria}
                  disabled={savingVehicle}
                  onChange={e =>
                    atualizarCampo('categoria', e.target.value)
                  }
                >
                  <option value="">
                    Selecione uma categoria
                  </option>

                  {activeCategories.map(c => (
                    <option
                      key={c.categoria_veiculo_id}
                      value={c.categoria_veiculo_id}
                    >
                      {c.categoria_veiculo_nome}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  className="form-label"
                  htmlFor="vehicle-daily-rate"
                >
                  Valor da diária
                </label>

                <input
                  id="vehicle-daily-rate"
                  className="form-input"
                  value={fmtCurrency(
                    buscarCategoria(form.categoria)
                      ?.categoria_veiculo_valor_diaria
                  )}
                  readOnly
                  style={{ background: '#F8FAFC' }}
                />
              </div>

              {renderField(
                'Ano de fabricação',
                'anoFabricacao',
                'number'
              )}

              {renderField(
                'Ano do modelo',
                'anoModelo',
                'number'
              )}

              {renderField(
                'Quilometragem (km)',
                'quilometragem',
                'number'
              )}

              <div>
                <label
                  className="form-label"
                  htmlFor="vehicle-initial-status"
                >
                  Status inicial
                </label>

                <input
                  id="vehicle-initial-status"
                  className="form-input"
                  value="Inativo"
                  readOnly
                  style={{ background: '#F8FAFC' }}
                />
              </div>
            </div>

            <p
              style={{
                fontSize: 13,
                color: '#64748B',
                marginTop: 16,
              }}
            >
              O veículo será cadastrado como inativo.
              A ativação ainda não está disponível.
            </p>

            {formError && (
              <p
                role="alert"
                style={{
                  color: '#DC2626',
                  fontSize: 13,
                  marginTop: 16,
                }}
              >
                {formError}
              </p>
            )}

            <div className="vehicle-modal-actions">
              <button
                className="btn-secondary"
                disabled={savingVehicle}
                onClick={() => {
                  setShowAddModal(false);
                  setFormError('');
                }}
              >
                Cancelar
              </button>

              <button
                className="btn-primary"
                disabled={savingVehicle}
                onClick={() => void cadastrarVeiculo()}
              >
                {savingVehicle
                  ? 'Cadastrando...'
                  : 'Cadastrar veículo'}
              </button>
            </div>
          </div>
        </div>
      )}
{/* Modal de desativação de veículo */}
{vehicleToDeactivate && (
  <div className="vehicle-modal-overlay">
    <div
      className="card vehicle-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="deactivate-vehicle-title"
      style={{ maxWidth: 480 }}
    >
      <h2
        id="deactivate-vehicle-title"
        style={{
          fontSize: 20,
          fontWeight: 800,
          color: '#1F2937',
          marginBottom: 16,
        }}
      >
        Desativar veículo
      </h2>

      <p
        style={{
          fontSize: 14,
          color: '#64748B',
          marginBottom: 16,
        }}
      >
        Tem certeza de que deseja desativar este veículo?
      </p>

      <div
        style={{
          background: '#F8FAFC',
          border: '1px solid #E2E8F0',
          borderRadius: 8,
          padding: 16,
          marginBottom: 16,
        }}
      >
        <div
          style={{
            fontWeight: 700,
            fontSize: 16,
            color: '#1F2937',
            marginBottom: 6,
          }}
        >
          {vehicleToDeactivate.veiculo_marca}{' '}
          {vehicleToDeactivate.veiculo_modelo}
        </div>

        <div style={{ fontSize: 14, color: '#64748B' }}>
          Placa: {vehicleToDeactivate.veiculo_placa}
        </div>

        <div style={{ fontSize: 14, color: '#64748B' }}>
          Status atual:{' '}
          {statusVeiculo(vehicleToDeactivate.veiculo_status).label}
        </div>
      </div>

      <div
        style={{
          background: '#FEF2F2',
          border: '1px solid #FECACA',
          borderRadius: 8,
          padding: 14,
          color: '#991B1B',
          fontSize: 13,
        }}
      >
        <strong>Atenção:</strong> o veículo permanecerá
        cadastrado no sistema, mas seu status será alterado
        para inativo. A reativação ainda não está disponível.
        Verifique se existem reservas vinculadas antes de
        confirmar esta operação.
      </div>

      {deactivationError && (
        <p
          role="alert"
          style={{
            color: '#DC2626',
            fontSize: 13,
            marginTop: 16,
          }}
        >
          {deactivationError}
        </p>
      )}

      <div className="vehicle-modal-actions">
        <button
          className="btn-secondary"
          disabled={deactivatingVehicle}
          onClick={() => {
            setVehicleToDeactivate(null);
            setDeactivationError('');
          }}
        >
          Cancelar
        </button>

        <button
          className="btn-primary"
          disabled={deactivatingVehicle}
          onClick={() => void desativarVeiculo()}
          style={{
            background: '#DC2626',
            borderColor: '#DC2626',
            color: '#FFFFFF',
            opacity: deactivatingVehicle ? 0.6 : 1,
          }}
        >
          {deactivatingVehicle
            ? 'Desativando...'
            : 'Confirmar desativação'}
        </button>
      </div>
    </div>
  </div>
)}
      {/* Modal de atualização de quilometragem */}
      {selectedVehicle && (
        <div className="vehicle-modal-overlay">
          <div
            className="card vehicle-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mileage-title"
            style={{ maxWidth: 440 }}
          >
            <h2
              id="mileage-title"
              style={{
                fontSize: 20,
                fontWeight: 800,
                color: '#1F2937',
                marginBottom: 8,
              }}
            >
              Atualizar quilometragem
            </h2>

            <p
              style={{
                fontSize: 14,
                color: '#64748B',
                marginBottom: 20,
              }}
            >
              {selectedVehicle.veiculo_marca}{' '}
              {selectedVehicle.veiculo_modelo}
              {' · '}
              {selectedVehicle.veiculo_placa}
            </p>

            <label
              className="form-label"
              htmlFor="current-mileage"
            >
              Quilometragem atual
            </label>

            <input
              id="current-mileage"
              className="form-input"
              value={`${selectedVehicle.veiculo_quilometragem.toLocaleString(
                'pt-BR'
              )} km`}
              readOnly
              style={{
                marginBottom: 16,
                background: '#F8FAFC',
              }}
            />

            <label
              className="form-label"
              htmlFor="new-mileage"
            >
              Nova quilometragem (km)
            </label>

            <input
              id="new-mileage"
              className="form-input"
              type="number"
              min={selectedVehicle.veiculo_quilometragem}
              step="1"
              value={newMileage}
              disabled={savingMileage}
              onChange={e => setNewMileage(e.target.value)}
              placeholder="Digite a nova quilometragem"
            />

            {actionError && (
              <p
                role="alert"
                style={{
                  color: '#DC2626',
                  fontSize: 13,
                  marginTop: 16,
                }}
              >
                {actionError}
              </p>
            )}

            <div className="vehicle-modal-actions">
              <button
                className="btn-secondary"
                disabled={savingMileage}
                onClick={() => {
                  setSelectedVehicle(null);
                  setActionError('');
                }}
              >
                Cancelar
              </button>

              <button
                className="btn-primary"
                disabled={savingMileage}
                onClick={() => void salvarQuilometragem()}
              >
                {savingMileage
                  ? 'Salvando...'
                  : 'Salvar alteração'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .vehicle-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 23, 42, 0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          z-index: 1000;
        }

        .vehicle-modal {
          width: 100%;
          max-height: 90vh;
          overflow-y: auto;
          padding: 28px;
          background: #fff;
        }

        .vehicle-form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
        }

        .vehicle-modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          margin-top: 24px;
          flex-wrap: wrap;
        }

        @media (max-width: 900px) {
          .vehicle-stats {
            grid-template-columns: repeat(2, 1fr) !important;
          }
        }

        @media (max-width: 480px) {
          .vehicle-stats {
            grid-template-columns: 1fr !important;
          }

          .vehicle-form-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
