import { Injectable } from '@angular/core';
import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

import { environment } from '../../../environments/environment';
import { AutenticacaoService } from '../auth/autenticacao.service';
import { SEM_AVISO_DE_ERRO } from './sem-aviso-de-erro.token';
import { MensagemService } from '../services/mensagem.service';

const INTERVALO_AVISO_MS = 5000;

@Injectable()
export class ErroInterceptor implements HttpInterceptor {
  private ultimoAviso = 0;

  constructor(
    private readonly auth: AutenticacaoService,
    private readonly router: Router,
    private readonly mensagens: MensagemService,
  ) {}

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return next.handle(req).pipe(
      catchError((erro: HttpErrorResponse) => {
        const doBackend = req.url.startsWith(environment.apiUrl);
        if (erro.status === 401 && doBackend) {
          // Token vencido ou revogado: sai. Página pública só perde o login e segue; página restrita vai ao login.
          const tinhaSessao = !!this.auth.token();
          this.auth.sair();
          if (tinhaSessao && rotaExigeLogin(this.router.url)) {
            this.router.navigate(['/auth/login'], { queryParams: { motivo: 'sessao-expirada' } });
          }
        } else if (!req.context.get(SEM_AVISO_DE_ERRO)) {
          this.avisarFalha(erro);
        }
        return throwError(() => erro);
      }),
    );
  }

  /** Sem resposta (status 0) ou erro do servidor (5xx): um toast, no máximo a cada 5 s. A tela mostra o próprio aviso. */
  private avisarFalha(erro: HttpErrorResponse): void {
    const semResposta = erro.status === 0;
    if (!semResposta && erro.status < 500) return;
    const agora = Date.now();
    if (agora - this.ultimoAviso < INTERVALO_AVISO_MS) return;
    this.ultimoAviso = agora;
    if (semResposta) {
      this.mensagens.exibir('Não foi possível conectar ao servidor. Verifique sua conexão e tente de novo.', 'danger');
    } else if (erro.status === 503) {
      this.mensagens.exibir('Serviço indisponível no momento. Tente de novo em instantes.', 'warning');
    } else {
      this.mensagens.exibir('Houve um erro no servidor. Tente novamente mais tarde.', 'danger');
    }
  }
}

/** A área privada (a mesma protegida por guard). O resto do app é público. */
export function rotaExigeLogin(url: string): boolean {
  const caminho = (url || '/').split(/[?#]/)[0];
  return caminho === '/app' || caminho.startsWith('/app/');
}
