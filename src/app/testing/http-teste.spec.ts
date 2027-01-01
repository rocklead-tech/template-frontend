import { HttpRequest } from '@angular/common/http';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Provider, Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { SEM_CARREGAMENTO_GLOBAL } from '../core/http/carregamento-global.interceptor';
import { SEM_AVISO_DE_ERRO } from '../core/http/sem-aviso-de-erro.token';

/**
 * Apoio dos specs de service (fica em `.spec.ts` para não entrar no build da aplicação; não tem testes próprios).
 */

/** Envelope `Retorno<T>` do backend. */
export function envelope<T>(dados: T[], paginacao: object = {}) {
  return { dados, paginacao, mensagem: 'ok' };
}

/** Sobe o TestBed só com o HttpClient de teste e devolve o service e o controle das requisições. */
export function prepararService<S>(tipo: Type<S>, providers: Provider[] = []): { servico: S; controle: HttpTestingController } {
  TestBed.configureTestingModule({ imports: [HttpClientTestingModule], providers });
  return { servico: TestBed.inject(tipo), controle: TestBed.inject(HttpTestingController) };
}

/** Os dois sinalizadores de contexto de uma requisição. */
export function contexto(req: HttpRequest<unknown>): { semAviso: boolean; semCarregamento: boolean } {
  return { semAviso: req.context.get(SEM_AVISO_DE_ERRO), semCarregamento: req.context.get(SEM_CARREGAMENTO_GLOBAL) };
}
