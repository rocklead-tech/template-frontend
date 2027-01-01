import { Injectable } from '@angular/core';
import { CanActivate, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';

import { AutenticacaoService } from './autenticacao.service';

/** Só deixa passar quem está logado; senão guarda o destino e leva ao login. */
@Injectable({ providedIn: 'root' })
export class AutenticacaoGuard implements CanActivate {
  constructor(
    private readonly auth: AutenticacaoService,
    private readonly router: Router,
  ) {}

  canActivate(_rota: unknown, estado: RouterStateSnapshot): Observable<boolean | UrlTree> {
    return this.auth.sessaoPronta().pipe(
      take(1),
      map((sessao) => {
        if (sessao) return true;
        this.auth.definirRotaPosLogin(estado.url);
        return this.router.createUrlTree(['/auth/login']);
      }),
    );
  }
}
