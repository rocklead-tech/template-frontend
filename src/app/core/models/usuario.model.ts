/** Usuário da sessão (`SessaoUsuarioResponse.usuario` do BFF). `id` é texto opaco. */
export interface Usuario {
  id: string;
  nome: string;
  sobrenome: string | null;
  email: string | null;
  /** Endereço da foto, quando o provedor do login manda uma. */
  foto: string | null;
}
