import { Injectable } from '@angular/core';
import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AutenticacaoService } from '../auth/autenticacao.service';

/** Põe o Bearer só nas chamadas ao BFF do aplicativo (nunca no auth nem em outro endereço). */
@Injectable()
export class AutenticacaoInterceptor implements HttpInterceptor {
  constructor(private readonly auth: AutenticacaoService) {}

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    if (!req.url.startsWith(environment.apiUrl)) return next.handle(req);
    // Requisição que já traz o token (montar a sessão com um token recém-recebido) não é sobrescrita.
    if (req.headers.has('Authorization')) return next.handle(req);
    const token = this.auth.token();
    if (!token) return next.handle(req);
    return next.handle(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
  }
}
