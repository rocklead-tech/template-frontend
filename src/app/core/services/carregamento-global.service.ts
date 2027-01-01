import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of, timer } from 'rxjs';
import { distinctUntilChanged, map, switchMap } from 'rxjs/operators';

/** Atraso para a tela aparecer: respostas rápidas não piscam. */
const ATRASO_MS = 300;

/**
 * Conta as ações de gravação em andamento.
 * - `bloqueado$`: na hora em que a primeira começa (a camada transparente segura o segundo clique);
 * - `visivel$`: depois de 300 ms seguidos (escurece e mostra "Aguarde, processando...").
 */
@Injectable({ providedIn: 'root' })
export class CarregamentoGlobalService {
  private readonly contador$ = new BehaviorSubject<number>(0);

  readonly bloqueado$: Observable<boolean> = this.contador$.pipe(
    map((n) => n > 0),
    distinctUntilChanged(),
  );

  readonly visivel$: Observable<boolean> = this.bloqueado$.pipe(
    switchMap((ativo) => (ativo ? timer(ATRASO_MS).pipe(map(() => true)) : of(false))),
    distinctUntilChanged(),
  );

  iniciar(): void {
    this.contador$.next(this.contador$.value + 1);
  }

  terminar(): void {
    this.contador$.next(Math.max(0, this.contador$.value - 1));
  }
}
