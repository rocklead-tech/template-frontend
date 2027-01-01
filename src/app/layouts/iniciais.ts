import { Usuario } from '../core/models/usuario.model';

/** Iniciais do nome e do sobrenome, para o avatar (site) e o topo estreito (área privada). */
export function iniciais(usuario: Usuario): string {
  return [usuario.nome, usuario.sobrenome]
    .map((parte) => (parte ?? '').trim().charAt(0))
    .join('')
    .toUpperCase();
}
