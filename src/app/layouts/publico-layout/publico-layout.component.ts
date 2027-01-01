import { Component } from '@angular/core';
import { IsActiveMatchOptions, Router } from '@angular/router';
import { Observable } from 'rxjs';

import { AutenticacaoService } from '../../core/auth/autenticacao.service';
import { ROTA_INICIAL_PRIVADA } from '../../core/auth/rota-inicial';
import { SessaoUsuario } from '../../core/models/sessao-usuario.model';
import { iniciais } from '../iniciais';

/** Layout do site público: topo (marca, links, entrar ou avatar), conteúdo, rodapé e barra de baixo no celular. */
@Component({
  selector: 'app-publico-layout',
  templateUrl: './publico-layout.component.html',
  styleUrls: ['./publico-layout.component.scss'],
})
export class PublicoLayoutComponent {
  readonly rotaPainel = ROTA_INICIAL_PRIVADA;
  readonly ano = new Intl.DateTimeFormat('pt-BR', { year: 'numeric' }).format(new Date());
  readonly sessao$: Observable<SessaoUsuario | null>;
  /** "Início" e "Como funciona" são a mesma rota: o fragmento separa qual está ativo. */
  readonly inicioExato: IsActiveMatchOptions = { paths: 'exact', queryParams: 'ignored', fragment: 'exact', matrixParams: 'ignored' };

  readonly iniciais = iniciais;

  constructor(
    private readonly auth: AutenticacaoService,
    private readonly router: Router,
  ) {
    this.sessao$ = auth.sessao$;
  }

  sair(): void {
    this.auth.sair();
    this.router.navigate(['/']);
  }
}
