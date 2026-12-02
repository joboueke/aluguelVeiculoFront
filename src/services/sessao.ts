// Guarda o token JWT do usuário logado. Sem armazenamento disponível,
// o login dura só até a página ser recarregada.
const CHAVE = "aluguel.token";

export function obterToken(): string | null {
  try {
    return localStorage.getItem(CHAVE);
  } catch {
    return null;
  }
}

export function salvarToken(token: string): void {
  try {
    localStorage.setItem(CHAVE, token);
  } catch {
    // Sem armazenamento: o usuário precisará entrar de novo após recarregar.
  }
}

export function limparToken(): void {
  try {
    localStorage.removeItem(CHAVE);
  } catch {
    // Nada a limpar.
  }
}
