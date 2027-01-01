import { linkInterno } from './link.util';

describe('linkInterno', () => {
  it('aceita rota interna que comeca com uma barra so', () => {
    expect(linkInterno('/app/itens/id-3?aba=dados')).toBe('/app/itens/id-3?aba=dados');
    expect(linkInterno('/')).toBe('/');
  });

  it('recusa endereco externo, //host, relativo, vazio e nulo', () => {
    expect(linkInterno('https://site.com/x')).toBeNull();
    expect(linkInterno('//site.com/x')).toBeNull();
    expect(linkInterno('javascript:alert(1)')).toBeNull();
    expect(linkInterno('app/itens')).toBeNull();
    expect(linkInterno('')).toBeNull();
    expect(linkInterno(null)).toBeNull();
    expect(linkInterno(undefined)).toBeNull();
  });
});
