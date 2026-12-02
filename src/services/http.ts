import { obterToken } from "./sessao";

// Erro retornado pela API, com o status HTTP e a mensagem do servidor.
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, mensagem: string) {
    super(mensagem);
    this.name = "ApiError";
    this.status = status;
  }
}

/**
 * Faz uma requisição JSON. Envia o token do usuário logado, quando existir.
 * Lança ApiError quando a resposta não é 2xx.
 * O NestJS envia a mensagem em `message`, que pode ser uma lista (validação).
 */
export async function requisitar<T>(url: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const token = obterToken();
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const resposta = await fetch(url, { ...init, headers });

  const texto = await resposta.text();
  const corpo = texto ? JSON.parse(texto) : null;

  if (!resposta.ok) {
    const mensagem = corpo?.message;
    const textoErro = Array.isArray(mensagem)
      ? mensagem.join(", ")
      : (mensagem ?? `Erro ${resposta.status} ao chamar a API.`);
    throw new ApiError(resposta.status, textoErro);
  }

  return corpo as T;
}

/** Converte um valor decimal vindo da API (texto) em número. */
export function valor(decimal: string | null | undefined): number {
  return Number(decimal ?? 0);
}
