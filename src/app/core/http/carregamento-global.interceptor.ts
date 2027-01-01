import { Injectable } from '@angular/core';
import { HttpContextToken, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';

import { CarregamentoGlobalService } from '../services/carregamento-global.service';

/** `true` no HttpContext da chamada que não deve mostrar a tela "Aguarde, processando..." (sessão, consulta automática). */
export const SEM_CARREGAMENTO_GLOBAL = new HttpContextToken<boolean>(() => false);

const METODOS_DE_GRAVACAO = ['POST', 'PUT', 'PATCH', 'DELETE'];
const TRAVA_MS = 120_000;

@Injectable()
export class CarregamentoGlobalInterceptor implements HttpInterceptor {
  constructor(private readonly carregamento: CarregamentoGlobalService) {}

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    if (!METODOS_DE_GRAVACAO.includes(req.method) || req.context.get(SEM_CARREGAMENTO_GLOBAL)) {
      return next.handle(req);
    }
    this.carregamento.iniciar();
    let terminou = false;
    const terminar = () => {
      if (terminou) return;
      terminou = true;
      this.carregamento.terminar();
    };
    // Trava de segurança: requisição que não termina não pode deixar a tela bloqueada.
    const trava = setTimeout(() => {
      if (terminou) return;
      console.warn(`Requisição sem resposta há 120 s: ${req.method} ${req.url.split('?')[0]}`);
      terminar();
    }, TRAVA_MS);
    return next.handle(req).pipe(
      finalize(() => {
        clearTimeout(trava);
        terminar();
      }),
    );
  }
}
