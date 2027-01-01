import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';

import { CarregamentoGlobalService } from '../../../core/services/carregamento-global.service';
import { SharedModule } from '../../shared.module';
import { CarregamentoGlobalComponent } from './carregamento-global.component';

describe('CarregamentoGlobalComponent', () => {
  let fixture: ComponentFixture<CarregamentoGlobalComponent>;
  let carregamento: CarregamentoGlobalService;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [SharedModule] });
    carregamento = TestBed.inject(CarregamentoGlobalService);
    fixture = TestBed.createComponent(CarregamentoGlobalComponent);
    fixture.detectChanges();
  });

  const camada = () => (fixture.nativeElement as HTMLElement).querySelector('.carregamento-global');

  it('sem gravação em andamento, não há camada', () => {
    expect(camada()).toBeNull();
  });

  it('bloqueia na hora (camada transparente) e só mostra "Aguarde, processando..." depois de 300 ms', fakeAsync(() => {
    carregamento.iniciar();
    fixture.detectChanges();

    expect(camada()).not.toBeNull();
    expect(camada()!.classList).not.toContain('carregamento-global--visivel');
    expect(camada()!.textContent).not.toContain('Aguarde');

    tick(300);
    fixture.detectChanges();

    expect(camada()!.classList).toContain('carregamento-global--visivel');
    expect(camada()!.textContent).toContain('Aguarde, processando...');

    carregamento.terminar();
    fixture.detectChanges();
    expect(camada()).toBeNull();
  }));

  it('resposta rápida não chega a escurecer a tela', fakeAsync(() => {
    carregamento.iniciar();
    tick(100);
    carregamento.terminar();
    tick(300);
    fixture.detectChanges();

    expect(camada()).toBeNull();
  }));
});
