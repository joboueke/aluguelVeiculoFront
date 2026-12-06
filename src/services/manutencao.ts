import { URLS_SERVICOS } from "./config";
import { requisitar } from "./http";

export interface ManutencaoApi {
  manutencao_id: string;
  tipo_servico_id: string;
  usuario_id: string | null;
  veiculoId: string;
  manutencao_tipo: number;
  manutencao_descricao: string;
  manutencao_quilometragem: number;
  manutencao_iniciado: string;
  manutencao_previsao_termino: string | null;
  manutencao_concluido: string | null;
  manutencao_custo_total: string | null;
  manutencao_criado: string;
  manutencao_atualizado: string;
  manutencao_status: number;
}

const base = URLS_SERVICOS.manutencao;

export const manutencaoApi = {
  listar: () =>
    requisitar<ManutencaoApi[]>(
      `${base}/manutencao`,
      {},
      false
    ),

  buscarPorId: (id: string) =>
    requisitar<ManutencaoApi>(
      `${base}/manutencao/${id}`,
      {},
      false
    ),
};