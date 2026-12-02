// Endereços dos microserviços. Defina no .env do front (VITE_*) ou use os padrões locais.
export const URLS_SERVICOS = {
  frota: import.meta.env.VITE_FROTA_URL ?? "http://localhost:7542",
  reserva: import.meta.env.VITE_RESERVA_URL ?? "http://localhost:7543",
  cobranca: import.meta.env.VITE_COBRANCA_URL ?? "http://localhost:7544",
};
