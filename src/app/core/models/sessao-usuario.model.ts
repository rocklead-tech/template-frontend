import { Usuario } from './usuario.model';

/** SessaoUsuarioResponse do BFF (`POST /autenticacao/logar`, `GET /autenticacao/logado`). */
export interface SessaoUsuario {
  usuario: Usuario;
  perfis: string[];
  admin: boolean;
  provedor: string;
}
