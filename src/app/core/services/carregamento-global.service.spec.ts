import { fakeAsync, tick } from '@angular/core/testing';

import { CarregamentoGlobalService } from './carregamento-global.service';

describe('CarregamentoGlobalService', () => {
  it('bloqueia na hora e mostra so depois de 300 ms', fakeAsync(() => {
    const s = new CarregamentoGlobalService();
    let bloqueado = false;
    let visivel = false;
    s.bloqueado$.subscribe((v) => (bloqueado = v));
    s.visivel$.subscribe((v) => (visivel = v));

    s.iniciar();
    expect(bloqueado).toBeTrue();
    expect(visivel).toBeFalse();
    tick(300);
    expect(visivel).toBeTrue();

    s.terminar();
    expect(bloqueado).toBeFalse();
    expect(visivel).toBeFalse();
  }));

  it('so libera quando a ultima acao termina', () => {
    const s = new CarregamentoGlobalService();
    let bloqueado = false;
    s.bloqueado$.subscribe((v) => (bloqueado = v));
    s.iniciar();
    s.iniciar();
    s.terminar();
    expect(bloqueado).toBeTrue();
    s.terminar();
    expect(bloqueado).toBeFalse();
  });

  it('terminar a mais nao deixa o contador negativo', () => {
    const s = new CarregamentoGlobalService();
    let bloqueado = false;
    s.bloqueado$.subscribe((v) => (bloqueado = v));
    s.terminar();
    s.iniciar();
    expect(bloqueado).toBeTrue();
  });

  it('resposta antes de 300 ms nunca fica visivel', fakeAsync(() => {
    const s = new CarregamentoGlobalService();
    const historico: boolean[] = [];
    s.visivel$.subscribe((v) => historico.push(v));
    s.iniciar();
    tick(100);
    s.terminar();
    tick(1000);
    expect(historico).not.toContain(true);
  }));
});
