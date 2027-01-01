import { Component, Input } from '@angular/core';
import { AbstractControl, ValidationErrors } from '@angular/forms';

/**
 * Mensagem de erro de um campo, no padrão do Bootstrap (vermelha, abaixo do campo). Aparece depois que a pessoa mexe
 * no campo ou tenta salvar (`markAllAsTouched`).
 *   <input formControlName="nome" [class.is-invalid]="invalido(form.controls.nome)" />
 *   <app-erro-campo [controle]="form.controls.nome"></app-erro-campo>
 */
@Component({
  selector: 'app-erro-campo',
  template: `<div *ngIf="mensagem" class="invalid-feedback d-block">{{ mensagem }}</div>`,
})
export class ErroCampoComponent {
  @Input() controle: AbstractControl | null = null;
  /** Texto próprio para um erro (ex.: { min: 'O valor precisa ser maior que zero.' }). */
  @Input() mensagens: Record<string, string> = {};

  get mensagem(): string {
    const c = this.controle;
    if (!c || !c.errors || !(c.touched || c.dirty)) return '';
    const erros: ValidationErrors = c.errors;
    const chave = Object.keys(erros)[0];
    const info = erros[chave] as { requiredLength?: number; min?: number; max?: number };
    if (this.mensagens[chave]) return this.mensagens[chave];
    switch (chave) {
      case 'required': return 'Campo obrigatório.';
      case 'minlength': return `Use pelo menos ${info.requiredLength} caracteres.`;
      case 'maxlength': return `Use no máximo ${info.requiredLength} caracteres.`;
      case 'min': return `O mínimo é ${info.min}.`;
      case 'max': return `O máximo é ${info.max}.`;
      case 'codigo': return 'Use só letras sem acento, números, ponto, hífen e sublinhado.';
      case 'telefone': return 'Telefone inválido. Informe DDD e número.';
      case 'pattern': return 'Formato inválido.';
      default: return 'Valor inválido.';
    }
  }
}

/** O campo deve aparecer em vermelho? (mesma regra da mensagem) */
export function campoInvalido(c: AbstractControl | null | undefined): boolean {
  return !!c && c.invalid && (c.touched || c.dirty);
}
