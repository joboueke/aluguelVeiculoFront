import { URLS_SERVICOS } from "./config";
import { requisitar } from "./http";

// Formato devolvido pelo microserviço de reserva.
export interface ReservaApi {
  reserva_id: string;
  usuario_id: string;
  reserva_veiculo_id: string;
  reserva_retirada_prevista: string;
  reserva_devolucao_prevista: string;
  reserva_retirada_real: string | null;
  reserva_devolucao_real: string | null;
  reserva_valor_estimado: string;
  reserva_status: number;
  reserva_criada: string;
  reserva_atualizada: string;
  reserva_cancelada: string | null;
}

// O cliente é identificado pelo token enviado no login, não pelo corpo.
export interface NovaReservaApi {
  veiculoId: number;
  retiradaPrevista: string;
  devolucaoPrevista: string;
}

const base = URLS_SERVICOS.reserva;

export const reservasApi = {
  listar: () => requisitar<ReservaApi[]>(`${base}/reservas`),

  buscarPorId: (id: string) => requisitar<ReservaApi>(`${base}/reservas/${id}`),

  criar: (dados: NovaReservaApi) =>
    requisitar<ReservaApi>(`${base}/reservas`, {
      method: "POST",
      body: JSON.stringify(dados),
    }),

  // Cancela a reserva e as cobranças dela (o serviço de reserva faz isso).
  cancelar: (id: string) =>
    requisitar<ReservaApi>(`${base}/reservas/${id}`, { method: "DELETE" }),
};
