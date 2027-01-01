import { Component, Input } from '@angular/core';

/**
 * Faixa escura no topo de cada tela da área privada: onde a pessoa está (grupo do menu e tela de cima), o título, o que
 * a tela faz e as ações. O estilo está em `styles.scss` (`.cab-pagina`), porque também vale para o que é projetado.
 *
 *   <app-cabecalho-pagina trilha="Cadastros" icone="bi-people" titulo="Clientes" descricao="Quem compra de você.">
 *     <span selo class="pilula ativa">Ativo</span>                   <- ao lado do título (opcional)
 *     <span info class="cab-pagina__chip">5 clientes</span>          <- chip abaixo da descrição (opcional)
 *     <a class="btn btn-primary" routerLink="novo">Novo cliente</a>   <- ações, à direita (o primário fica branco)
 *   </app-cabecalho-pagina>
 */
@Component({
  selector: 'app-cabecalho-pagina',
  template: `
    <header class="cab-pagina">
      <i *ngIf="icone" class="bi cab-pagina__marca" [ngClass]="icone" aria-hidden="true"></i>
      <span *ngIf="icone" class="cab-pagina__icone" aria-hidden="true"><i class="bi" [ngClass]="icone"></i></span>
      <div class="cab-pagina__texto">
        <a *ngIf="voltarLink" class="cab-pagina__voltar" [routerLink]="voltarLink">
          <i class="bi bi-arrow-left" aria-hidden="true"></i>{{ voltarTexto }}
        </a>
        <nav *ngIf="trilha || pai" class="cab-pagina__migalha" aria-label="Onde você está">
          <span *ngIf="trilha">{{ trilha }}</span>
          <i *ngIf="trilha && pai" class="bi bi-chevron-right" aria-hidden="true"></i>
          <a *ngIf="pai" [routerLink]="paiLink">{{ pai }}</a>
          <i class="bi bi-chevron-right" aria-hidden="true"></i>
          <span aria-current="page">{{ titulo }}</span>
        </nav>
        <h1>{{ titulo }} <ng-content select="[selo]"></ng-content></h1>
        <p *ngIf="descricao">{{ descricao }}</p>
        <div class="cab-pagina__info"><ng-content select="[info]"></ng-content></div>
      </div>
      <div class="cab-pagina__acoes"><ng-content></ng-content></div>
    </header>
  `,
})
export class CabecalhoPaginaComponent {
  @Input({ required: true }) titulo = '';
  /** O que a tela faz, em uma frase. */
  @Input() descricao = '';
  /** Ícone do Bootstrap Icons, o mesmo do item no menu (ex.: "bi-people"). */
  @Input() icone = '';
  /** Grupo do menu (ex.: "Cadastros"). */
  @Input() trilha = '';
  /** Migalha: nome e rota da tela de cima. */
  @Input() pai = '';
  @Input() paiLink = '/';
  /** Link "voltar" (formulários e detalhes). */
  @Input() voltarLink = '';
  @Input() voltarTexto = 'Voltar à lista';
}
