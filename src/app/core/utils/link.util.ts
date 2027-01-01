/**
 * Rota interna segura para navegar: começa com uma barra só (`/app/...`). Um destino guardado no aparelho ou recebido de
 * fora não pode ser um endereço externo nem `//host`.
 */
export function linkInterno(link: string | null | undefined): string | null {
  return link && /^\/(?!\/)/.test(link) ? link : null;
}
