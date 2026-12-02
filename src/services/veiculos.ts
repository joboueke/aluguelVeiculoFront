import { URLS_SERVICOS } from "./config";
import { requisitar } from "./http";

// Formatos devolvidos pelo microserviço de frota.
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

const base = URLS_SERVICOS.frota;

export const veiculosApi = {
  listar: () => requisitar<VeiculoApi[]>(`${base}/veiculos`),

  buscarPorId: (id: string) => requisitar<VeiculoApi>(`${base}/veiculos/${id}`),

  listarCategorias: () => requisitar<CategoriaApi[]>(`${base}/veiculos/categorias`),

  buscarDiaria: (id: string) => requisitar<DiariaApi>(`${base}/veiculos/${id}/diaria`),

  listarBloqueios: (id: string, inicio: Date, fim: Date) => {
    const query = new URLSearchParams({
      inicio: inicio.toISOString(),
      fim: fim.toISOString(),
    });
    return requisitar<BloqueioApi[]>(`${base}/veiculos/${id}/bloqueios?${query.toString()}`);
  },
};
