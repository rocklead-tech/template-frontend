import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';

import { SharedModule } from '../../shared.module';

/** Como uma tela usa o campo: ligado a um FormControl<number | null>. */
@Component({
  template: `<app-campo-moeda idCampo="preco" [formControl]="preco" [invalido]="invalido"></app-campo-moeda>`,
})
class TelaComCampoMoedaComponent {
  readonly preco = new FormControl<number | null>(null);
  invalido = false;
}

/** Uso sem formulário: o campo não pode quebrar. */
@Component({ template: `<app-campo-moeda idCampo="solto"></app-campo-moeda>` })
class CampoSoltoComponent {}

/** O Intl separa "R$" do número com espaço não separável. */
const semNbsp = (texto: string) => texto.replace(/\u00a0/g, ' ');

describe('CampoMoedaComponent', () => {
  let fixture: ComponentFixture<TelaComCampoMoedaComponent>;
  let tela: TelaComCampoMoedaComponent;
  let input: HTMLInputElement;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [SharedModule], declarations: [TelaComCampoMoedaComponent, CampoSoltoComponent] });
    fixture = TestBed.createComponent(TelaComCampoMoedaComponent);
    tela = fixture.componentInstance;
    fixture.detectChanges();
    input = (fixture.nativeElement as HTMLElement).querySelector('input')!;
  });

  function digitar(texto: string): void {
    input.value = texto;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  it('põe o idCampo no input (para o <label for> de quem usa)', () => {
    expect(input.id).toBe('preco');
  });

  it('mostra o valor do controle formatado em reais', () => {
    tela.preco.setValue(1234.5);
    fixture.detectChanges();

    expect(semNbsp(input.value)).toBe('R$ 1.234,50');
  });

  it('valor null deixa o campo vazio, com o placeholder', () => {
    tela.preco.setValue(39.9);
    tela.preco.setValue(null);
    fixture.detectChanges();

    expect(input.value).toBe('');
    expect(input.placeholder).toBe('R$ 0,00');
  });

  it('os dígitos entram pela direita, como centavos, e o controle recebe number', () => {
    digitar('3990');

    expect(tela.preco.value).toBe(39.9);
    expect(semNbsp(input.value)).toBe('R$ 39,90');
  });

  it('ignora letras e símbolos e descarta zeros à esquerda', () => {
    digitar('R$ 0005a');

    expect(tela.preco.value).toBe(0.05);
    expect(semNbsp(input.value)).toBe('R$ 0,05');
  });

  it('sem dígitos, o controle recebe null e o campo fica vazio', () => {
    digitar('abc');

    expect(tela.preco.value).toBeNull();
    expect(input.value).toBe('');
  });

  it('aceita no máximo 12 dígitos (R$ 9.999.999.999,99)', () => {
    digitar('99999999999999');

    expect(tela.preco.value).toBe(9999999999.99);
  });

  it('sair do campo marca o controle como tocado', () => {
    input.dispatchEvent(new Event('blur'));

    expect(tela.preco.touched).toBeTrue();
  });

  it('acompanha o disable do controle', () => {
    tela.preco.disable();
    fixture.detectChanges();
    expect(input.disabled).toBeTrue();

    tela.preco.enable();
    fixture.detectChanges();
    expect(input.disabled).toBeFalse();
  });

  it('[invalido] deixa o campo vermelho e marca aria-invalid', () => {
    tela.invalido = true;
    fixture.detectChanges();

    expect(input.classList).toContain('is-invalid');
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });

  it('funciona sem formulário ligado (digitar e sair não quebram)', () => {
    const solto = TestBed.createComponent(CampoSoltoComponent);
    solto.detectChanges();
    const campo = (solto.nativeElement as HTMLElement).querySelector('input')!;

    campo.value = '150';
    campo.dispatchEvent(new Event('input'));
    campo.dispatchEvent(new Event('blur'));

    expect(semNbsp(campo.value)).toBe('R$ 1,50');
  });
});
