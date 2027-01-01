import { MensagemService, Mensagem } from './mensagem.service';

describe('MensagemService', () => {
  it('comeca sem mensagem', () => {
    let atual: Mensagem | null | undefined;
    new MensagemService().mensagem$.subscribe((m) => (atual = m));
    expect(atual).toBeNull();
  });

  it('exibe com tipo danger e 4 s por padrao', () => {
    const s = new MensagemService();
    let atual = null as Mensagem | null;
    s.mensagem$.subscribe((m) => (atual = m));
    s.exibir('Falhou');
    expect(atual).toEqual({ texto: 'Falhou', tipo: 'danger', duracao: 4000 });
  });

  it('respeita o tipo e a duracao informados', () => {
    const s = new MensagemService();
    let atual = null as Mensagem | null;
    s.mensagem$.subscribe((m) => (atual = m));
    s.exibir('Ok', 'success', 2000);
    expect(atual).toEqual({ texto: 'Ok', tipo: 'success', duracao: 2000 });
  });
});
