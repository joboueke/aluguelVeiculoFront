import { URLS_SERVICOS } from "./config";
import { requisitar } from "./http";
import { limparToken, obterToken, salvarToken } from "./sessao";

// Códigos de papel gravados pelo serviço de Frota.
export const PAPEL_USUARIO = {
  admin: 1,
  funcionario: 2,
  cliente: 3,
} as const;

export type PapelUsuario = keyof typeof PAPEL_USUARIO;

export interface UsuarioApi {
  usuario_id: string;
  usuario_nome: string;
  usuario_email: string;
  usuario_papel: number;
  usuario_ativo: boolean;
  usuario_criado: string;
  usuario_atualizado: string;
}

export interface DadosCadastro {
  nome: string;
  email: string;
  senha: string;
}

const base = URLS_SERVICOS.frota;

export function papelDoUsuario(codigo: number): PapelUsuario {
  const papel = (Object.keys(PAPEL_USUARIO) as PapelUsuario[]).find(
    (chave) => PAPEL_USUARIO[chave] === codigo,
  );
  if (!papel) throw new Error(`Papel de usuário desconhecido: ${codigo}`);
  return papel;
}

export const authApi = {
  // Cadastro público: sempre cria cliente. Depois do cadastro, chame entrar().
  cadastrar: (dados: DadosCadastro) =>
    requisitar<UsuarioApi>(`${base}/auth/cadastro`, {
      method: "POST",
      body: JSON.stringify(dados),
    }),

  // Faz login e guarda o token para as próximas requisições.
  async entrar(email: string, senha: string): Promise<UsuarioApi> {
    const resposta = await requisitar<{ access_token: string; usuario: UsuarioApi }>(
      `${base}/auth/login`,
      {
        method: "POST",
        body: JSON.stringify({ email, senha }),
      },
    );
    salvarToken(resposta.access_token);
    return resposta.usuario;
  },

  // Dados do usuário logado. Falha com 401 se o token estiver expirado.
  eu: () => requisitar<UsuarioApi>(`${base}/auth/me`),

  sair: () => limparToken(),

  estaLogado: () => obterToken() !== null,
};

// Só admin consegue usar este cadastro.
export const usuariosApi = {
  cadastrarFuncionario: (dados: DadosCadastro) =>
    requisitar<UsuarioApi>(`${base}/usuarios`, {
      method: "POST",
      body: JSON.stringify(dados),
    }),
};
