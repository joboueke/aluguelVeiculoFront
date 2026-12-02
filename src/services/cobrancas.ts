import { URLS_SERVICOS } from "./config";
import { ApiError, requisitar } from "./http";

// Formatos devolvidos pelo microserviço de cobrança.
export interface CobrancaApi {
  cobranca_id: string;
  reserva_id: string;
  cobranca_valor_base: string;
  cobranca_valor_adicional: string;
  cobranca_valor_desconto: string;
  cobranca_valor_total: string;
  cobranca_status: number;
  cobranca_criado: string;
  cobranca_atualizado: string;
}

export interface PagamentoApi {
  pagamento_id: string;
  cobranca_id: string;
  usuario_id: string | null;
  pagamento_forma: number | null;
  pagamento_valor: string | null;
  pagamento_pago_em: string | null;
  pagamento_transacao_externa_id: string | null;
  pagamento_status: number | null;
}

// Campos obrigatórios no DTO de pagamento da cobrança.
export interface NovoPagamentoApi {
  usuario_id: number;
  cobranca_id: number;
  pagamento_forma: number;
  pagamento_valor: number;
  pagamento_pago_em: string;
  pagamento_transacao_externa_id: string;
  pagamento_status: number;
}

const base = URLS_SERVICOS.cobranca;

export const cobrancasApi = {
  // Reserva sem cobranças responde 404: tratamos como lista vazia.
  listarPorReserva: async (reservaId: string): Promise<CobrancaApi[]> => {
    try {
      return await requisitar<CobrancaApi[]>(`${base}/charge/reserva/${reservaId}`);
    } catch (erro) {
      if (erro instanceof ApiError && erro.status === 404) return [];
      throw erro;
    }
  },

  buscarPorId: (id: string) => requisitar<CobrancaApi>(`${base}/charge/${id}`),

  registrarPagamento: (dados: NovoPagamentoApi) =>
    requisitar<PagamentoApi>(`${base}/payment`, {
      method: "POST",
      body: JSON.stringify(dados),
    }),
};
