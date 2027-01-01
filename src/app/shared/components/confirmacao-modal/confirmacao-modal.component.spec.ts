import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedModule } from '../../shared.module';
import { ConfirmacaoModalComponent } from './confirmacao-modal.component';

describe('ConfirmacaoModalComponent', () => {
  let fixture: ComponentFixture<ConfirmacaoModalComponent>;
  let modal: ConfirmacaoModalComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [SharedModule] });
    fixture = TestBed.createComponent(ConfirmacaoModalComponent);
    modal = fixture.componentInstance;
    modal.titulo = 'Excluir produto';
    modal.mensagem = '«Caneca» será excluído.';
    modal.textoConfirmar = 'Excluir produto';
    fixture.detectChanges();
  });

  const el = () => fixture.nativeElement as HTMLElement;
  const botoes = () => Array.from(el().querySelectorAll<HTMLButtonElement>('button'));
  const botao = (texto: string) => botoes().find((b) => b.textContent!.trim() === texto)!;
  const fechar = () => el().querySelector<HTMLButtonElement>('.btn-close')!;

  it('mostra o título, a mensagem e o texto do botão de confirmar', () => {
    expect(el().querySelector('#confirmacao-titulo')!.textContent).toBe('Excluir produto');
    expect(el().querySelector('#confirmacao-mensagem')!.textContent).toBe('«Caneca» será excluído.');
    expect(botao('Excluir produto')).toBeDefined();
  });

  it('confirmar emite "confirmar"', () => {
    const confirmou = spyOn(modal.confirmar, 'emit');
    botao('Excluir produto').click();
    expect(confirmou).toHaveBeenCalledTimes(1);
  });

  it('"Cancelar" e o X emitem "cancelar"', () => {
    const cancelou = spyOn(modal.cancelar, 'emit');
    botao('Cancelar').click();
    fechar().click();
    expect(cancelou).toHaveBeenCalledTimes(2);
  });

  it('por padrão o botão de confirmar é vermelho (ação destrutiva); com perigo=false, é o primário', () => {
    expect(botao('Excluir produto').classList).toContain('btn-danger');

    fixture.componentRef.setInput('perigo', false);
    fixture.detectChanges();

    expect(botao('Excluir produto').classList).toContain('btn-primary');
  });

  it('processando trava os três botões e mostra o indicador no de confirmar', () => {
    fixture.componentRef.setInput('processando', true);
    fixture.detectChanges();

    expect(botoes().every((b) => b.disabled)).toBeTrue();
    expect(botao('Excluir produto').querySelector('.spinner-border')).not.toBeNull();
  });
});
