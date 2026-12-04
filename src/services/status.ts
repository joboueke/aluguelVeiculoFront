import type { BillingStatus, ReservationStatus } from "../data/mock";

// Códigos numéricos de cada serviço para os status usados no front.
// Se o serviço criar um código novo, esta função lança erro em vez de exibir um status errado.
const RESERVA: Record<number, ReservationStatus> = {
  1: "pending",
  2: "confirmed",
  3: "in_progress",
  4: "finished",
  5: "cancelled",
};

const COBRANCA: Record<number, BillingStatus> = {
  0: "pending",
  1: "paid",
  2: "cancelled",
};

export function statusDaReserva(codigo: number): ReservationStatus {
  const status = RESERVA[codigo];
  if (!status) throw new Error(`Status de reserva desconhecido: ${codigo}`);
  return status;
}

export function statusDaCobranca(codigo: number): BillingStatus {
  const status = COBRANCA[codigo];
  if (!status) throw new Error(`Status de cobrança desconhecido: ${codigo}`);
  return status;
}
export function statusDaFrota(codigo: number): string {
  switch (codigo) {
    case 0:
      return "Inativo";
    case 1:
      return "Ativo";
    default:
      return "Status desconhecido";
  }
}
