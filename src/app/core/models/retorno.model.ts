export interface Paginacao {
  pagina: number;
  limite: number;
  total: number;
  totalPaginas: number;
}

/** Envelope do backend: `{ dados, paginacao, mensagem }`. */
export interface Retorno<T> {
  dados: T[];
  paginacao: Paginacao | Record<string, never>;
  mensagem: string;
}

export function temPaginacao(p: Paginacao | Record<string, never>): p is Paginacao {
  return (p as Paginacao).total !== undefined;
}
