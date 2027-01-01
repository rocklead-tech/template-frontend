import { of } from 'rxjs';

import { Retorno } from '../models/retorno.model';
import { codigoDoErro, comoNumeros, mensagemDoErro, pegarLista, pegarListaPaginada, pegarPrimeiro } from './retorno.util';

function envelope<T>(dados: T[], paginacao: Retorno<T>['paginacao'] = {}): Retorno<T> {
  return { dados, paginacao, mensagem: 'ok' };
}

describe('retorno.util', () => {
  describe('pegarPrimeiro', () => {
    it('devolve o primeiro item de dados', (done) => {
      of(envelope(['a', 'b'])).pipe(pegarPrimeiro()).subscribe((v) => {
        expect(v).toBe('a');
        done();
      });
    });

    it('devolve undefined quando dados vem vazio', (done) => {
      of(envelope<string>([])).pipe(pegarPrimeiro()).subscribe((v) => {
        expect(v).toBeUndefined();
        done();
      });
    });
  });

  describe('pegarLista', () => {
    it('devolve a lista inteira', (done) => {
      of(envelope([1, 2, 3])).pipe(pegarLista()).subscribe((v) => {
        expect(v).toEqual([1, 2, 3]);
        done();
      });
    });

    it('devolve lista vazia quando nao ha itens', (done) => {
      of(envelope<number>([])).pipe(pegarLista()).subscribe((v) => {
        expect(v).toEqual([]);
        done();
      });
    });
  });

  describe('pegarListaPaginada', () => {
    it('devolve a paginacao quando o backend a envia', (done) => {
      const paginacao = { pagina: 1, limite: 10, total: 25, totalPaginas: 3 };
      of(envelope([1, 2], paginacao)).pipe(pegarListaPaginada()).subscribe((v) => {
        expect(v).toEqual({ dados: [1, 2], paginacao });
        done();
      });
    });

    it('devolve paginacao null quando o objeto vem vazio', (done) => {
      of(envelope([1], {})).pipe(pegarListaPaginada()).subscribe((v) => {
        expect(v.dados).toEqual([1]);
        expect(v.paginacao).toBeNull();
        done();
      });
    });
  });

  describe('comoNumeros', () => {
    it('converte os campos informados de texto para numero', () => {
      const r = comoNumeros({ valor: '45.00' as string | number, nome: 'x' }, ['valor']);
      expect(r.valor).toBe(45);
      expect(r.nome).toBe('x');
    });

    it('mantem null e undefined como estao', () => {
      const r = comoNumeros({ a: null, b: undefined, c: '3' } as { a: string | null; b?: string; c: string }, ['a', 'b', 'c']);
      expect(r.a).toBeNull();
      expect(r.b).toBeUndefined();
      expect(r.c as unknown).toBe(3);
    });

    it('nao altera o objeto original nem os campos nao informados', () => {
      const original = { valor: '1.50', outro: '2.00' };
      const r = comoNumeros(original, ['valor']);
      expect(original.valor).toBe('1.50');
      expect(r.outro).toBe('2.00');
    });
  });

  describe('mensagemDoErro', () => {
    it('usa a mensagem em texto do backend', () => {
      expect(mensagemDoErro({ error: { mensagem: 'Codigo invalido' } })).toBe('Codigo invalido');
    });

    it('junta a lista de mensagens da validacao', () => {
      expect(mensagemDoErro({ error: { mensagem: ['Nome obrigatorio', 'Email invalido'] } })).toBe('Nome obrigatorio Email invalido');
    });

    it('cai no padrao informado quando nao ha mensagem', () => {
      expect(mensagemDoErro({ error: {} }, 'Padrao')).toBe('Padrao');
      expect(mensagemDoErro({ error: { mensagem: '' } }, 'Padrao')).toBe('Padrao');
      expect(mensagemDoErro(null, 'Padrao')).toBe('Padrao');
      expect(mensagemDoErro(undefined, 'Padrao')).toBe('Padrao');
    });

    it('usa o texto padrao da funcao quando nenhum e informado', () => {
      expect(mensagemDoErro({})).toBe('Não foi possível concluir. Tente de novo.');
    });

    it('ignora mensagem que nao e texto nem lista', () => {
      expect(mensagemDoErro({ error: { mensagem: 42 } }, 'Padrao')).toBe('Padrao');
    });
  });

  describe('codigoDoErro', () => {
    it('devolve o code do backend', () => {
      expect(codigoDoErro({ error: { code: 'CAMPO_EM_USO' } })).toBe('CAMPO_EM_USO');
    });

    it('devolve null sem code, com code vazio ou sem corpo', () => {
      expect(codigoDoErro({ error: {} })).toBeNull();
      expect(codigoDoErro({ error: { code: '' } })).toBeNull();
      expect(codigoDoErro({ error: { code: 7 } })).toBeNull();
      expect(codigoDoErro(null)).toBeNull();
    });
  });
});
