
import { URLS_SERVICOS } from "./config";
import { requisitar } from "./http";

export interface VeiculoApi {
  veiculo_id: string;
  categoria_veiculo_id: string;
  veiculo_placa: string;
  veiculo_marca: string;
  veiculo_modelo: string;
  veiculo_ano_fabricacao: number;
  veiculo_ano_modelo: number;
  veiculo_cor: string | null;
  veiculo_quilometragem: number;
  veiculo_status: number;
  veiculo_criado: string;
  veiculo_atualizado: string;
}

export interface CategoriaApi {
  categoria_veiculo_id: string;
  categoria_veiculo_nome: string;
  categoria_veiculo_descricao: string | null;
  categoria_veiculo_valor_diaria: string;
  categoria_veiculo_ativo: boolean;
  categoria_veiculo_status: number | null;
}

export interface DiariaApi {
  veiculo_id: string;
  categoria_veiculo_id: string;
  valor_diaria: string;
}

export interface BloqueioApi {
  bloqueio_veiculo_id: string;
  veiculo_id: string;
  referencia_externa_id: string;
  tipo: number;
  data_inicio: string;
  data_final: string;
}

// Dados para cadastro de veículo
export interface CriarVeiculoDto {
  categoria_veiculo_id: string;
  veiculo_placa: string;
  veiculo_marca: string;
  veiculo_modelo: string;
  veiculo_ano_fabricacao: number;
  veiculo_ano_modelo: number;
  veiculo_cor?: string;
  veiculo_quilometragem?: number;
  veiculo_status: number;
}

// Dados para cadastro de categoria
export interface CriarCategoriaDto {
  categoria_veiculo_nome: string;
  categoria_veiculo_descricao?: string;
  categoria_veiculo_valor_diaria: string;
  categoria_veiculo_ativo?: boolean;
  categoria_veiculo_status?: number;
}

// Dados para atualização de quilometragem
export interface AtualizarQuilometragemDto {
  veiculo_quilometragem: number;
}

const base = URLS_SERVICOS.frota;

export const veiculosApi = {

  // Listar veículos
  listar: () =>
    requisitar<VeiculoApi[]>(`${base}/veiculos`),

  // Buscar veículo por ID
  buscarPorId: (id: string) =>
    requisitar<VeiculoApi>(`${base}/veiculos/${id}`),

  // Listar categorias
  listarCategorias: () =>
    requisitar<CategoriaApi[]>(`${base}/veiculos/categorias`),

  // Consultar valor da diária
  buscarDiaria: (id: string) =>
    requisitar<DiariaApi>(`${base}/veiculos/${id}/diaria`),

  // Consultar bloqueios
  listarBloqueios: (id: string, inicio: Date, fim: Date) => {
    const query = new URLSearchParams({
      inicio: inicio.toISOString(),
      fim: fim.toISOString(),
    });

    return requisitar<BloqueioApi[]>(
      `${base}/veiculos/${id}/bloqueios?${query.toString()}`
    );
  },

    // Cadastrar veículo
  cadastrar: (dados: CriarVeiculoDto) =>
    requisitar<VeiculoApi>(`${base}/veiculos`, {
      method: "POST",
      body: JSON.stringify(dados),
    }),

  // Cadastrar categoria
  cadastrarCategoria: (dados: CriarCategoriaDto) =>
    requisitar<CategoriaApi>(`${base}/veiculos/categorias`, {
      method: "POST",
      body: JSON.stringify(dados),
    }),

  // Atualizar quilometragem
  atualizarQuilometragem: (
    id: string,
    dados: AtualizarQuilometragemDto
  ) =>
    requisitar<VeiculoApi>(
      `${base}/veiculos/${id}/quilometragem`,
      {
        method: "PATCH",
        body: JSON.stringify(dados),
      }
    ),

  // Desativar veículo
  desativar: (id: string) =>
    requisitar<{
      mensagem: string;
      veiculo_id?: string;
      veiculo_status?: number;
    }>(`${base}/veiculos/${id}`, {
      method: "DELETE",
    }),
};

