import { MoedaBrlPipe } from './moeda-brl.pipe';

/** O Intl usa espaco inseparavel entre o R$ e o numero: normaliza para comparar. */
const normal = (s: string) => s.replace(/\s/g, ' ');

describe('MoedaBrlPipe', () => {
  const pipe = new MoedaBrlPipe();

  it('formata numero em reais', () => {
    expect(normal(pipe.transform(1234.5))).toBe('R$ 1.234,50');
    expect(normal(pipe.transform(0))).toBe('R$ 0,00');
  });

  it('converte texto decimal do Postgres', () => {
    expect(normal(pipe.transform('45.00'))).toBe('R$ 45,00');
  });

  it('devolve travessao para null, undefined, vazio e texto nao numerico', () => {
    expect(pipe.transform(null)).toBe('—');
    expect(pipe.transform(undefined)).toBe('—');
    expect(pipe.transform('')).toBe('—');
    expect(pipe.transform('abc')).toBe('—');
  });
});
