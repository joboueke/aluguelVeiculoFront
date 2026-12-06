// Todas as chamadas passam pelo gateway, que encaminha cada rota ao microserviço certo.
// Por padrão, aponta para o gateway publicado. Para outro endereço, defina VITE_API_URL no .env.
const URL_GATEWAY =
  import.meta.env.VITE_API_URL ?? "http://academico3.rj.senac.br/aluguelveiculos/gateway";

export const URLS_SERVICOS = {
  frota: URL_GATEWAY,
  reserva: URL_GATEWAY,
  cobranca: URL_GATEWAY,
  manutencao: URL_GATEWAY,
};
