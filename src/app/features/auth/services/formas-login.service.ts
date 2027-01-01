import { Injectable } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { environment } from '../../../../environments/environment';
import { SEM_AVISO_DE_ERRO } from '../../../core/http/sem-aviso-de-erro.token';
import { FormaLogin, FormasLoginResposta } from '../../../core/models/forma-login.model';

/** Quais botões de login mostrar: o servico-autenticacao diz o que está configurado para o aplicativo. */
@Injectable({ providedIn: 'root' })
export class FormasLoginService {
  constructor(private readonly http: HttpClient) {}

  listar(): Observable<FormaLogin[]> {
    return this.http
      .get<FormasLoginResposta>(`${environment.apiAuthUrl}/auth/formas`, {
        params: { id: environment.aplicativoId },
        // A tela de login mostra o próprio aviso com "Tentar de novo".
        context: new HttpContext().set(SEM_AVISO_DE_ERRO, true),
      })
      .pipe(map((r) => r.formas.filter((f) => f.ativo)));
  }
}
