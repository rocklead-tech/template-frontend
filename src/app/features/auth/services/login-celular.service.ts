import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { switchMap } from 'rxjs/operators';

import { environment } from '../../../../environments/environment';
import { AutenticacaoService } from '../../../core/auth/autenticacao.service';
import { SessaoUsuario } from '../../../core/models/sessao-usuario.model';

/** Resposta ao pedir o código. `codigoDev` só vem fora de produção, quando o WhatsApp não entregou. */
export interface RespostaCodigo {
  mensagem: string;
  reenviarEmSegundos: number;
  codigoDev?: string;
}

/**
 * Login pelo celular: código no WhatsApp, direto no servico-autenticacao, e depois a sessão no BFF. Só aparece com
 * `environment.login.celular` (o envio do código precisa estar configurado no auth).
 */
@Injectable({ providedIn: 'root' })
export class LoginCelularService {
  constructor(
    private readonly http: HttpClient,
    private readonly auth: AutenticacaoService,
  ) {}

  pedirCodigo(telefone: string): Observable<RespostaCodigo> {
    return this.http.post<RespostaCodigo>(`${environment.apiAuthUrl}/celular/codigo`, {
      aplicativo: environment.aplicativoId,
      telefone,
    });
  }

  entrar(telefone: string, codigo: string, nome: string): Observable<SessaoUsuario | null> {
    return this.http
      .post<{ token: string; novo: boolean }>(`${environment.apiAuthUrl}/celular/entrar`, {
        aplicativo: environment.aplicativoId,
        telefone,
        codigo,
        nome,
      })
      .pipe(switchMap((r) => this.auth.completarLoginComToken(r.token)));
  }
}
