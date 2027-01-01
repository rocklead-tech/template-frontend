import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedModule } from '../../shared.module';

/** Como a tela usa: `[(mensagem)]` ligado a um campo do componente. */
@Component({
  template: `<app-mensagem-alerta [(mensagem)]="erro" [variante]="variante"></app-mensagem-alerta>`,
})
class TelaComAlertaComponent {
  erro: string | null = null;
  variante: 'success' | 'danger' | 'warning' | 'info' = 'danger';
}

describe('MensagemAlertaComponent', () => {
  let fixture: ComponentFixture<TelaComAlertaComponent>;
  let tela: TelaComAlertaComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [SharedModule], declarations: [TelaComAlertaComponent] });
    fixture = TestBed.createComponent(TelaComAlertaComponent);
    tela = fixture.componentInstance;
    fixture.detectChanges();
  });

  const alerta = () => (fixture.nativeElement as HTMLElement).querySelector('.alert');

  it('sem mensagem, não mostra nada', () => {
    expect(alerta()).toBeNull();
  });

  it('mostra a mensagem com a cor da variante', () => {
    tela.erro = 'Não foi possível salvar.';
    tela.variante = 'warning';
    fixture.detectChanges();

    expect(alerta()!.textContent).toContain('Não foi possível salvar.');
    expect(alerta()!.classList).toContain('alert-warning');
  });

  it('fechar esconde o alerta e devolve null para a tela (two-way binding)', () => {
    tela.erro = 'Não foi possível salvar.';
    fixture.detectChanges();

    alerta()!.querySelector<HTMLButtonElement>('.btn-close')!.click();
    fixture.detectChanges();

    expect(tela.erro).toBeNull();
    expect(alerta()).toBeNull();
  });

  const casos: Array<{ variante: TelaComAlertaComponent['variante']; icone: string }> = [
    { variante: 'success', icone: 'bi-check-circle-fill' },
    { variante: 'danger', icone: 'bi-exclamation-triangle-fill' },
    { variante: 'warning', icone: 'bi-exclamation-circle-fill' },
    { variante: 'info', icone: 'bi-info-circle-fill' },
  ];
  casos.forEach(({ variante, icone }) => {
    it(`variante "${variante}" mostra o ícone ${icone} à esquerda do texto, escondido do leitor de tela`, () => {
      tela.erro = 'Aviso.';
      tela.variante = variante;
      fixture.detectChanges();

      const primeiro = alerta()!.firstElementChild!;
      expect(primeiro.tagName).toBe('I');
      expect(primeiro.classList).toContain(icone);
      expect(primeiro.getAttribute('aria-hidden')).toBe('true');
      expect(alerta()!.querySelectorAll('i.bi').length).toBe(1);
      expect(alerta()!.classList).toContain('alert-com-icone');
    });
  });
});
