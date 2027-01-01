import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-mensagem-alerta',
  template: `
    <div *ngIf="mensagem" [class]="'alert alert-' + variante + ' alert-dismissible alert-com-icone fade show'" role="alert">
      <i class="bi" [ngClass]="icones[variante]" aria-hidden="true"></i>
      <span>{{ mensagem }}</span>
      <button type="button" class="btn-close" aria-label="Fechar" (click)="fechar()"></button>
    </div>
  `,
})
export class MensagemAlertaComponent {
  readonly icones = {
    success: 'bi-check-circle-fill',
    danger: 'bi-exclamation-triangle-fill',
    warning: 'bi-exclamation-circle-fill',
    info: 'bi-info-circle-fill',
  };
  @Input() mensagem: string | null = null;
  @Input() variante: 'success' | 'danger' | 'warning' | 'info' = 'info';
  @Output() mensagemChange = new EventEmitter<string | null>();

  fechar(): void {
    this.mensagem = null;
    this.mensagemChange.emit(null);
  }
}
