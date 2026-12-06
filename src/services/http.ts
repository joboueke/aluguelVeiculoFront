
import { obterToken } from "./sessao";

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, mensagem: string) {
    super(mensagem);
    this.name = "ApiError";
    this.status = status;
  }
}

const TIMEOUT_MS = 15000;

export async function requisitar<T>(
  url: string,
  init: RequestInit = {},
  enviarToken: boolean = true
): Promise<T> {
  const headers = new Headers(init.headers);

  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (enviarToken) {
  const token = obterToken();

  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }
} else {
  headers.delete("Authorization");
}

  const timeout = AbortSignal.timeout(TIMEOUT_MS);

  const signal = init.signal
    ? AbortSignal.any([init.signal, timeout])
    : timeout;

  try {
    const resposta = await fetch(url, {
      ...init,
      headers,
      signal,
    });

    const texto = await resposta.text();

    let corpo: any = null;

    if (texto) {
      try {
        corpo = JSON.parse(texto);
      } catch {
        if (resposta.ok) {
          throw new ApiError(
            resposta.status,
            "O servidor retornou uma resposta inválida."
          );
        }
      }
    }

    if (!resposta.ok) {
      const mensagem = corpo?.message ?? corpo?.erro;

      const textoErro = Array.isArray(mensagem)
        ? mensagem.join(", ")
        : typeof mensagem === "string"
          ? mensagem
          : `Erro ${resposta.status} ao chamar a API.`;

      throw new ApiError(resposta.status, textoErro);
    }

    return corpo as T;

  } catch (erro) {
    if (erro instanceof ApiError) {
      throw erro;
    }

    if (timeout.aborted) {
      throw new ApiError(
        408,
        "O servidor demorou muito para responder. Tente novamente."
      );
    }

    if (init.signal?.aborted) {
      throw erro;
    }

    throw new ApiError(
      0,
      "Não foi possível conectar ao servidor. Verifique sua conexão."
    );
  }
}

export function valor(
  decimal: string | null | undefined
): number {
  return Number(decimal ?? 0);
}
