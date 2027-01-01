import { Injectable } from '@angular/core';
import { CanActivate, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';

import { AutenticacaoService } from './autenticacao.service';
import { ROTA_INICIAL_PRIVADA } from './rota-inicial';

/**
 * Só o perfil ADMIN passa (a tela só esconde: quem garante é o BFF). Nenhuma rota do template o usa: ligue com
 * `canActivate: [AdminGuard]` na rota que for só de administrador.
 */
@Injectable({ providedIn: 'root' })
export class AdminGuard implements CanActivate {
  constructor(
    private readonly auth: AutenticacaoService,
    private readonly router: Router,
  ) {}

  canActivate(_rota: unknown, estado: RouterStateSnapshot): Observable<boolean | UrlTree> {
    return this.auth.sessaoPronta().pipe(
      take(1),
      map((sessao) => {
        if (!sessao) {
          this.auth.definirRotaPosLogin(estado.url);
          return this.router.createUrlTree(['/auth/login']);
        }
        return this.auth.ehAdmin() ? true : this.router.createUrlTree([ROTA_INICIAL_PRIVADA]);
      }),
    );
  }
}
