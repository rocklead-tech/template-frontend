import { OperatorFunction } from 'rxjs';
import { map } from 'rxjs/operators';

import { Paginacao, Retorno, temPaginacao } from '../models/retorno.model';

/** Primeiro item de `dados` (ou `undefined` quando o backend devolve `dados: []`). */
export function pegarPrimeiro<T>(): OperatorFunction<Retorno<T>, T> {
  return map((r: Retorno<T>) => r.dados[0]);
}

export function pegarLista<T>(): OperatorFunction<Retorno<T>, T[]> {
  return map((r: Retorno<T>) => r.dados);
}

export interface ListaPaginada<T> {
  dados: T[];
  paginacao: Paginacao | null;
}

export function pegarListaPaginada<T>(): OperatorFunction<Retorno<T>, ListaPaginada<T>> {
  return map((r: Retorno<T>) => ({
    dados: r.dados,
    paginacao: temPaginacao(r.paginacao) ? r.paginacao : null,
  }));
}

/** Mensagem de erro do backend (`{ mensagem }`, texto ou lista da validação) ou a padrão. */
export function mensagemDoErro(erro: unknown, padrao = 'Não foi possível concluir. Tente de novo.'): string {
  const m = (erro as { error?: { mensagem?: unknown } })?.error?.mensagem;
  if (Array.isArray(m)) return m.join(' ');
  return typeof m === 'string' && m ? m : padrao;
}

/** O `code` do erro do backend (`{ dados: [], mensagem, code }`), quando houver. */
export function codigoDoErro(erro: unknown): string | null {
  const c = (erro as { error?: { code?: unknown } })?.error?.code;
  return typeof c === 'string' && c ? c : null;
}

/** O Postgres pode devolver decimais como texto ("45.00"): converte os campos informados para número. */
export function comoNumeros<T extends object>(obj: T, campos: (keyof T)[]): T {
  const copia = { ...obj };
  for (const c of campos) {
    if (copia[c] !== null && copia[c] !== undefined) (copia as Record<keyof T, unknown>)[c] = Number(copia[c]);
  }
  return copia;
}
