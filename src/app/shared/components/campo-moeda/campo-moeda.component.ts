import { Component, Input, Optional, Self } from '@angular/core';
import { ControlValueAccessor, NgControl } from '@angular/forms';

/** 12 dígitos = 9.999.999.999,99. */
const MAXIMO_DE_DIGITOS = 12;

/**
 * Campo de dinheiro em pt-BR para Reactive Forms: a pessoa digita só números (os centavos entram pela direita) e o
 * controle recebe `number`, ou `null` quando o campo está vazio.
 *   <app-campo-moeda idCampo="preco" formControlName="preco" [invalido]="..."></app-campo-moeda>
 */
@Component({
  selector: 'app-campo-moeda',
  template: `
    <input
      #campo
      type="text"
      inputmode="numeric"
      autocomplete="off"
      class="form-control"
      [class.is-invalid]="invalido"
      [attr.aria-invalid]="invalido"
      [id]="idCampo"
      [placeholder]="placeholder"
      [disabled]="desabilitado"
      [value]="texto"
      (input)="aoDigitar(campo)"
      (blur)="aoSair()"
    />
  `,
})
export class CampoMoedaComponent implements ControlValueAccessor {
  /** `id` do input interno, para o `<label for>` de quem usa. */
  @Input() idCampo = '';
  @Input() placeholder = 'R$ 0,00';
  @Input() invalido = false;

  texto = '';
  desabilitado = false;

  private readonly formato = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  private aoMudar: (valor: number | null) => void = () => {};
  private aoTocar: () => void = () => {};

  constructor(@Optional() @Self() controle: NgControl | null) {
    // Registra-se direto no NgControl (em vez do provider NG_VALUE_ACCESSOR, que exigiria referência adiantada).
    if (controle) controle.valueAccessor = this;
  }

  writeValue(valor: number | null): void {
    this.texto = valor === null || valor === undefined ? '' : this.formato.format(valor);
  }

  registerOnChange(fn: (valor: number | null) => void): void {
    this.aoMudar = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.aoTocar = fn;
  }

  setDisabledState(desabilitado: boolean): void {
    this.desabilitado = desabilitado;
  }

  /** O texto é reescrito no próprio input: assim uma letra digitada não fica na tela. */
  aoDigitar(campo: HTMLInputElement): void {
    const digitos = campo.value.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, MAXIMO_DE_DIGITOS);
    const valor = digitos ? Number(digitos) / 100 : null;
    this.texto = valor === null ? '' : this.formato.format(valor);
    campo.value = this.texto;
    this.aoMudar(valor);
  }

  aoSair(): void {
    this.aoTocar();
  }
}
