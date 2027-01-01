import { Component } from '@angular/core';

import { CarregamentoGlobalService } from '../../../core/services/carregamento-global.service';

/** Tela cheia "Aguarde, processando..." das ações de gravação. */
@Component({
  selector: 'app-carregamento-global',
  template: `
    <!-- Bloqueia os cliques já no início (transparente); escurece e mostra o texto só depois de 300 ms. -->
    <ng-container *ngIf="{ bloqueado: carregamento.bloqueado$ | async, visivel: carregamento.visivel$ | async } as estado">
    <div
      *ngIf="estado.bloqueado"
      class="carregamento-global"
      [class.carregamento-global--visivel]="estado.visivel"
      aria-busy="true"
    >
      <div class="carregamento-global__caixa" role="status" aria-live="polite" *ngIf="estado.visivel">
        <span class="spinner-border text-light" aria-hidden="true"></span>
        <span class="carregamento-global__texto">Aguarde, processando...</span>
      </div>
    </div>
    </ng-container>
  `,
  styles: [
    `
      .carregamento-global {
        position: fixed;
        inset: 0;
        z-index: 2000;
        display: flex;
        align-items: center;
        justify-content: center;
        background: transparent;
        cursor: progress;
        touch-action: none;
      }
      .carregamento-global--visivel {
        background: rgba(0, 0, 0, 0.55);
      }
      .carregamento-global__caixa {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.75rem;
        color: #fff;
        text-align: center;
        padding: 1rem;
      }
      .carregamento-global__texto {
        font-weight: 500;
      }
    `,
  ],
})
export class CarregamentoGlobalComponent {
  constructor(readonly carregamento: CarregamentoGlobalService) {}
}
