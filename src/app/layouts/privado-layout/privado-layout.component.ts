import { Component, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';

import { AutenticacaoService } from '../../core/auth/autenticacao.service';
import { ROTA_INICIAL_PRIVADA } from '../../core/auth/rota-inicial';
import { SessaoUsuario } from '../../core/models/sessao-usuario.model';
import { iniciais } from '../iniciais';

export interface ItemMenu {
  rotulo: string;
  rota: string;
  icone: string;
}

/** Menu da área privada (lateral no computador; gaveta e barra de baixo no celular). Tela nova entra aqui. */
export const MENU_PRIVADO: readonly ItemMenu[] = [
  // EXEMPLO: troque pelo primeiro assunto do projeto.
  { rotulo: 'Produtos', rota: '/app/produtos', icone: 'bi-box-seam' },
];

/** Layout da área logada: topo escuro (marca e usuário), menu lateral e conteúdo. */
@Component({
  selector: 'app-privado-layout',
  templateUrl: './privado-layout.component.html',
  styleUrls: ['./privado-layout.component.scss'],
})
export class PrivadoLayoutComponent {
  readonly menu = MENU_PRIVADO;
  readonly rotaInicial = ROTA_INICIAL_PRIVADA;
  readonly sessao$: Observable<SessaoUsuario | null>;
  readonly iniciais = iniciais;
  /** Gaveta do menu no celular. */
  menuAberto = false;

  constructor(
    private readonly auth: AutenticacaoService,
    private readonly router: Router,
  ) {
    this.sessao$ = auth.sessao$;
  }

  /** Papel mostrado no topo (só exibição: quem garante o acesso é o BFF). */
  papel(sessao: SessaoUsuario): string {
    return sessao.admin ? 'ADMIN' : (sessao.perfis[0] ?? '');
  }

  alternarMenu(): void {
    this.menuAberto = !this.menuAberto;
  }

  @HostListener('document:keydown.escape')
  fecharMenu(): void {
    this.menuAberto = false;
  }

  sair(): void {
    this.auth.sair();
    this.router.navigate(['/']);
  }
}
