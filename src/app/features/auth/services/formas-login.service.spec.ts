import { HttpTestingController } from '@angular/common/http/testing';

import { environment } from '../../../../environments/environment';
import { FormaLogin } from '../../../core/models/forma-login.model';
import { contexto, prepararService } from '../../../testing/http-teste.spec';
import { FormasLoginService } from './formas-login.service';

describe('FormasLoginService', () => {
  const url = `${environment.apiAuthUrl}/auth/formas`;
  let servico: FormasLoginService;
  let controle: HttpTestingController;

  beforeEach(() => ({ servico, controle } = prepararService(FormasLoginService)));
  afterEach(() => controle.verify());

  it('pergunta ao servico-autenticacao as formas do aplicativo (GET /auth/formas?id=<aplicativoId>)', () => {
    servico.listar().subscribe();

    const req = controle.expectOne((r) => r.url === url);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('id')).toBe(environment.aplicativoId);
    req.flush({ formas: [] });
  });

  it('devolve só as formas ativas, na ordem em que vieram', () => {
    let formas: FormaLogin[] = [];

    servico.listar().subscribe((f) => (formas = f));
    controle.expectOne((r) => r.url === url).flush({
      formas: [
        { id: 'google', nome: 'Google', ativo: true },
        { id: 'meta', nome: 'Meta', ativo: false },
        { id: 'github', nome: 'GitHub', ativo: true },
      ],
    });

    expect(formas.map((f) => f.id)).toEqual(['google', 'github']);
  });

  it('vai sem o toast geral de erro: a tela de login mostra o próprio aviso com "Tentar de novo"', () => {
    servico.listar().subscribe();

    const req = controle.expectOne((r) => r.url === url);
    expect(contexto(req.request).semAviso).toBeTrue();
    req.flush({ formas: [] });
  });

  it('repassa o erro (serviço fora do ar) para a tela', () => {
    let status: number | undefined;

    servico.listar().subscribe({ error: (e) => (status = e.status) });
    controle.expectOne((r) => r.url === url).flush(null, { status: 503, statusText: 'Service Unavailable' });

    expect(status).toBe(503);
  });
});
