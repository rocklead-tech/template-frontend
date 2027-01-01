import { paraParams } from './params.util';

describe('paraParams', () => {
  it('monta a query string com os valores informados', () => {
    const p = paraParams({ pagina: 2, busca: 'abc', ativo: false });
    expect(p.get('pagina')).toBe('2');
    expect(p.get('busca')).toBe('abc');
    expect(p.get('ativo')).toBe('false');
  });

  it('ignora undefined, null e texto vazio, mas mantem o zero', () => {
    const p = paraParams({ a: undefined, b: null, c: '', d: 0 });
    expect(p.has('a')).toBeFalse();
    expect(p.has('b')).toBeFalse();
    expect(p.has('c')).toBeFalse();
    expect(p.get('d')).toBe('0');
  });
});
