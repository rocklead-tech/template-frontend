import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { MensagemService, MensagemTipo } from '../../../core/services/mensagem.service';

/** Toast global (sucesso, aviso, erro), alimentado pelo `MensagemService`. */
@Component({
  selector: 'app-mensagem',
  templateUrl: './mensagem.component.html',
})
export class MensagemComponent implements OnInit, OnDestroy {
  visivel = false;
  texto = '';
  tipo: MensagemTipo = 'danger';

  private temporizador: ReturnType<typeof setTimeout> | null = null;
  private readonly destruir$ = new Subject<void>();

  constructor(private readonly mensagens: MensagemService) {}

  ngOnInit(): void {
    this.mensagens.mensagem$.pipe(takeUntil(this.destruir$)).subscribe((m) => {
      if (!m) return;
      this.texto = m.texto;
      this.tipo = m.tipo;
      this.visivel = true;
      if (this.temporizador) clearTimeout(this.temporizador);
      this.temporizador = setTimeout(() => (this.visivel = false), m.duracao);
    });
  }

  ngOnDestroy(): void {
    if (this.temporizador) clearTimeout(this.temporizador);
    this.destruir$.next();
    this.destruir$.complete();
  }
}
