import { Usuario } from '../core/models/usuario.model';
import { iniciais } from './iniciais';

function usuario(parcial: Partial<Usuario> = {}): Usuario {
  return { id: 'id-1', nome: 'Ana', sobrenome: 'Souza', email: 'ana@exemplo.com', foto: null, ...parcial };
}

describe('iniciais', () => {
  it('usa a primeira letra do nome e do sobrenome, em maiúsculas', () => {
    expect(iniciais(usuario({ nome: 'ana', sobrenome: 'souza' }))).toBe('AS');
  });

  it('usa só a primeira letra de cada parte, mesmo com nome composto', () => {
    expect(iniciais(usuario({ nome: 'Maria Clara', sobrenome: 'de Souza' }))).toBe('MD');
  });

  it('sem sobrenome, fica só a inicial do nome', () => {
    expect(iniciais(usuario({ sobrenome: null }))).toBe('A');
  });

  it('ignora os espaços das pontas e o sobrenome em branco', () => {
    expect(iniciais(usuario({ nome: '  bia ', sobrenome: '  ' }))).toBe('B');
  });

  it('sem nome e sem sobrenome, devolve texto vazio', () => {
    expect(iniciais(usuario({ nome: '', sobrenome: null }))).toBe('');
  });
});
