import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

const aparar = (valor: unknown) => String(valor ?? '').trim();

/** Celular com DDD: de 10 a 13 dígitos (com ou sem o 55). Vazio passa: use `required` junto. */
export function telefone(): ValidatorFn {
  return (c: AbstractControl): ValidationErrors | null => {
    const d = String(c.value ?? '').replace(/\D/g, '');
    if (!d) return null;
    return d.length >= 10 && d.length <= 13 ? null : { telefone: true };
  };
}

/**
 * Texto conferido SEM os espaços das pontas, como o BFF grava: obrigatório quando `minimo` > 0, com tamanho entre
 * `minimo` e `maximo`. Os erros têm o formato dos do Angular (`required`, `minlength`, `maxlength`).
 */
export function textoAparado(minimo: number, maximo: number): ValidatorFn {
  return (c: AbstractControl): ValidationErrors | null => {
    const texto = aparar(c.value);
    if (!texto) return minimo > 0 ? { required: true } : null;
    if (texto.length < minimo) return { minlength: { requiredLength: minimo, actualLength: texto.length } };
    return texto.length > maximo ? { maxlength: { requiredLength: maximo, actualLength: texto.length } } : null;
  };
}

/** Código de cadastro: letras sem acento, números, ponto, sublinhado e hífen. Vazio passa: use junto do obrigatório. */
export function codigoSimples(): ValidatorFn {
  return (c: AbstractControl): ValidationErrors | null => {
    const texto = aparar(c.value);
    return !texto || /^[A-Za-z0-9._-]+$/.test(texto) ? null : { codigo: true };
  };
}
