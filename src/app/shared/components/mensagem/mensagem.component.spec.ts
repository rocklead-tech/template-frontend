import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';

import { MensagemService } from '../../../core/services/mensagem.service';
import { SharedModule } from '../../shared.module';
import { MensagemComponent } from './mensagem.component';

describe('MensagemComponent', () => {
  let fixture: ComponentFixture<MensagemComponent>;
  let servico: MensagemService;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [SharedModule] });
    servico = TestBed.inject(MensagemService);
    fixture = TestBed.createComponent(MensagemComponent);
    fixture.detectChanges();
  });

  const alerta = () => (fixture.nativeElement as HTMLElement).querySelector('.alert');

  it('começa escondido', () => {
    expect(alerta()).toBeNull();
  });

  it('mostra o texto com a cor e o ícone do tipo e some depois da duração', fakeAsync(() => {
    servico.exibir('Produto cadastrado.', 'success', 1000);
    fixture.detectChanges();

    expect(alerta()!.textContent!.trim()).toBe('Produto cadastrado.');
    expect(alerta()!.classList).toContain('alert-success');
    expect(alerta()!.querySelector('.bi-check-circle-fill')).not.toBeNull();

    tick(1000);
    fixture.detectChanges();
    expect(alerta()).toBeNull();
  }));

  it('erro (padrão) e aviso usam as próprias cores', fakeAsync(() => {
    servico.exibir('Falhou.');
    fixture.detectChanges();
    expect(alerta()!.classList).toContain('alert-danger');

    servico.exibir('Atenção.', 'warning');
    fixture.detectChanges();
    expect(alerta()!.classList).toContain('alert-warning');
    expect(alerta()!.querySelector('.bi-exclamation-circle-fill')).not.toBeNull();

    tick(4000);
  }));

  it('uma mensagem nova reinicia o tempo (a anterior não a esconde antes da hora)', fakeAsync(() => {
    servico.exibir('Primeira', 'success', 1000);
    tick(800);
    servico.exibir('Segunda', 'success', 1000);

    tick(500);
    fixture.detectChanges();
    expect(alerta()!.textContent!.trim()).toBe('Segunda');

    tick(500);
    fixture.detectChanges();
    expect(alerta()).toBeNull();
  }));

  it('ao sair da tela, cancela o tempo pendente e para de ouvir o serviço', fakeAsync(() => {
    servico.exibir('Pendente', 'success', 1000);
    const componente = fixture.componentInstance;

    fixture.destroy();
    servico.exibir('Depois', 'danger');

    expect(componente.texto).toBe('Pendente');
    // Sem temporizador pendente: o fakeAsync falharia se sobrasse algum.
  }));

  it('ao sair da tela sem mensagem, não há tempo a cancelar', () => {
    expect(() => fixture.destroy()).not.toThrow();
  });
});
