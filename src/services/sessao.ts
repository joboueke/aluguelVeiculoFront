
const CHAVE = "aluguel.token";

let tokenEmMemoria: string | null = null;

function tokenExpirado(token: string): boolean {
  try {
    const partes = token.split(".");

    if (partes.length !== 3) {
      return true;
    }

    const base64 = partes[1]
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    const payload = JSON.parse(atob(base64));

    if (typeof payload.exp !== "number") {
      return true;
    }

    return Date.now() >= payload.exp * 1000;
  } catch {
    return true;
  }
}

export function obterToken(): string | null {
  let token = tokenEmMemoria;

  try {
    token = localStorage.getItem(CHAVE) ?? tokenEmMemoria;
  } catch {
    // Utiliza o token em memoria.
  }

  if (!token) {
    return null;
  }

  if (tokenExpirado(token)) {
    limparToken();
    return null;
  }

  return token;
}

export function salvarToken(token: string): void {
  tokenEmMemoria = token;

  try {
    localStorage.setItem(CHAVE, token);
  } catch {
    // Mantem a sessao em memoria.
  }
}

export function limparToken(): void {
  tokenEmMemoria = null;

  try {
    localStorage.removeItem(CHAVE);
  } catch {
    // Nada a limpar.
  }
}
