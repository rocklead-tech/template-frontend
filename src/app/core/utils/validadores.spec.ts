import { FormControl } from '@angular/forms';

import { codigoSimples, telefone, textoAparado } from './validadores';

describe('validadores', () => {
  describe('telefone()', () => {
    const validar = (valor: string | null) => telefone()(new FormControl(valor));

    it('aceita de 10 a 13 digitos, com ou sem mascara e 55', () => {
      expect(validar('1133334444')).toBeNull();
      expect(validar('(11) 99999-0000')).toBeNull();
      expect(validar('+55 11 99999-0000')).toBeNull();
    });

    it('recusa menos de 10 ou mais de 13 digitos', () => {
      expect(validar('123456789')).toEqual({ telefone: true });
      expect(validar('12345678901234')).toEqual({ telefone: true });
    });

    it('vazio passa', () => {
      expect(validar('')).toBeNull();
      expect(validar(null)).toBeNull();
    });
  });

  describe('textoAparado()', () => {
    const validar = (minimo: number, maximo: number, valor: string | null) => textoAparado(minimo, maximo)(new FormControl(valor));

    it('com mínimo acima de zero, vazio ou só espaços é obrigatório', () => {
      expect(validar(1, 10, '')).toEqual({ required: true });
      expect(validar(1, 10, '   ')).toEqual({ required: true });
      expect(validar(1, 10, null)).toEqual({ required: true });
    });

    it('com mínimo zero, vazio passa (campo opcional)', () => {
      expect(validar(0, 10, '')).toBeNull();
      expect(validar(0, 10, '   ')).toBeNull();
    });

    it('confere o tamanho sem os espaços das pontas, como o BFF grava', () => {
      expect(validar(2, 5, ' a ')).toEqual({ minlength: { requiredLength: 2, actualLength: 1 } });
      expect(validar(2, 5, '  ab  ')).toBeNull();
      expect(validar(2, 5, ' abcde ')).toBeNull();
      expect(validar(2, 5, 'abcdef')).toEqual({ maxlength: { requiredLength: 5, actualLength: 6 } });
    });
  });

  describe('codigoSimples()', () => {
    const validar = (valor: string | null) => codigoSimples()(new FormControl(valor));

    it('aceita letras sem acento, números, ponto, sublinhado e hífen (e ignora os espaços das pontas)', () => {
      expect(validar('CAN-001')).toBeNull();
      expect(validar('a.b_c-9')).toBeNull();
      expect(validar('  CAN-001  ')).toBeNull();
    });

    it('recusa espaço no meio, acento e outros símbolos', () => {
      expect(validar('CAN 001')).toEqual({ codigo: true });
      expect(validar('ÇÃO')).toEqual({ codigo: true });
      expect(validar('CAN#1')).toEqual({ codigo: true });
    });

    it('vazio passa (o obrigatório é outro validador)', () => {
      expect(validar('')).toBeNull();
      expect(validar(null)).toBeNull();
    });
  });
});
