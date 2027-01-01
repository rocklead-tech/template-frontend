import { Component, EventEmitter, Input, Output } from '@angular/core';

/** Janela de confirmação. O pai a mostra com `*ngIf` e trata `confirmar` e `cancelar`. */
@Component({
  selector: 'app-confirmacao-modal',
  templateUrl: './confirmacao-modal.component.html',
})
export class ConfirmacaoModalComponent {
  @Input() titulo = 'Confirmar';
  @Input() mensagem = '';
  @Input() textoConfirmar = 'Confirmar';
  /** Botão de confirmar em vermelho (ação destrutiva). */
  @Input() perigo = true;
  /** A ação está em andamento: trava os botões. */
  @Input() processando = false;
  @Output() confirmar = new EventEmitter<void>();
  @Output() cancelar = new EventEmitter<void>();
}
