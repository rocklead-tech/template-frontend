import { HttpTestingController } from '@angular/common/http/testing';

import { AutenticacaoService } from '../../../core/auth/autenticacao.service';
import { SessaoUsuario } from '../../../core/models/sessao-usuario.model';
import { environment } from '../../../../environments/environment';
import { prepararService } from '../../../testing/http-teste.spec';
import { of } from 'rxjs';
import { LoginCelularService } from './login-celular.service';

describe('LoginCelularService', () => {
  const sessao = { usuario: { id: 'id-1' } } as SessaoUsuario;
  let servico: LoginCelularService;
  let controle: HttpTestingController;
  let auth: jasmine.SpyObj<AutenticacaoService>;

  beforeEach(() => {
    auth = jasmine.createSpyObj<AutenticacaoService>('AutenticacaoService', ['completarLoginComToken']);
    ({ servico, controle } = prepararService(LoginCelularService, [{ provide: AutenticacaoService, useValue: auth }]));
  });
  afterEach(() => controle.verify());

  it('pedirCodigo: POST /celular/codigo no auth com aplicativo e telefone', () => {
    let r: unknown;
    servico.pedirCodigo('11999990000').subscribe((x) => (r = x));
    const req = controle.expectOne(`${environment.apiAuthUrl}/celular/codigo`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ aplicativo: environment.aplicativoId, telefone: '11999990000' });
    req.flush({ mensagem: 'Enviado', reenviarEmSegundos: 60 });
    expect(r).toEqual({ mensagem: 'Enviado', reenviarEmSegundos: 60 });
  });

  it('entrar: POST /celular/entrar e completa o login com o token recebido', () => {
    auth.completarLoginComToken.and.returnValue(of(sessao));
    let r: unknown;
    servico.entrar('11999990000', '123456', 'Ana').subscribe((x) => (r = x));
    const req = controle.expectOne(`${environment.apiAuthUrl}/celular/entrar`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ aplicativo: environment.aplicativoId, telefone: '11999990000', codigo: '123456', nome: 'Ana' });
    req.flush({ token: 'tk', novo: true });
    expect(auth.completarLoginComToken).toHaveBeenCalledWith('tk');
    expect(r).toBe(sessao);
  });

  it('entrar: erro do auth nao completa o login', () => {
    let status = 0;
    servico.entrar('1', '1', 'x').subscribe({ error: (e) => (status = e.status) });
    controle.expectOne(`${environment.apiAuthUrl}/celular/entrar`).flush({}, { status: 422, statusText: 'x' });
    expect(status).toBe(422);
    expect(auth.completarLoginComToken).not.toHaveBeenCalled();
  });
});
