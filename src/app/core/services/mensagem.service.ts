import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type MensagemTipo = 'success' | 'danger' | 'warning';

export interface Mensagem {
  texto: string;
  tipo: MensagemTipo;
  duracao: number;
}

/** Toast global (`<app-mensagem>` no `AppComponent`). */
@Injectable({ providedIn: 'root' })
export class MensagemService {
  private readonly mensagem = new BehaviorSubject<Mensagem | null>(null);
  readonly mensagem$ = this.mensagem.asObservable();

  exibir(texto: string, tipo: MensagemTipo = 'danger', duracao = 4000): void {
    this.mensagem.next({ texto, tipo, duracao });
  }
}
