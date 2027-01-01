import { HTTP_INTERCEPTORS, HttpClient, HttpContext } from '@angular/common/http';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { environment } from '../../../environments/environment';
import { AutenticacaoService } from '../auth/autenticacao.service';
import { MensagemService } from '../services/mensagem.service';
import { ErroInterceptor, rotaExigeLogin } from './erro.interceptor';
import { SEM_AVISO_DE_ERRO } from './sem-aviso-de-erro.token';

describe('ErroInterceptor', () => {
  const api = environment.apiUrl;
  let http: HttpClient;
  let controle: HttpTestingController;
  let auth: jasmine.SpyObj<AutenticacaoService>;
  let router: { url: string; navigate: jasmine.Spy };
  let mensagens: jasmine.SpyObj<MensagemService>;

  function falhar(url: string, status: number, contexto?: HttpContext): number {
    let recebido = -1;
    http.get(url, { context: contexto }).subscribe({ error: (e) => (recebido = e.status) });
    const req = controle.expectOne(url);
    if (status === 0) req.error(new ProgressEvent('error'));
    else req.flush({ mensagem: 'x' }, { status, statusText: 'Erro' });
    return recebido;
  }

  beforeEach(() => {
    auth = jasmine.createSpyObj<AutenticacaoService>('AutenticacaoService', ['token', 'sair']);
    router = { url: '/', navigate: jasmine.createSpy('navigate') };
    mensagens = jasmine.createSpyObj<MensagemService>('MensagemService', ['exibir']);
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        { provide: AutenticacaoService, useValue: auth },
        { provide: Router, useValue: router },
        { provide: MensagemService, useValue: mensagens },
        { provide: HTTP_INTERCEPTORS, useClass: ErroInterceptor, multi: true },
      ],
    });
    http = TestBed.inject(HttpClient);
    controle = TestBed.inject(HttpTestingController);
  });

  afterEach(() => controle.verify());

  describe('401 do backend', () => {
    it('sai e leva ao login quando tinha sessao e a rota exige login', () => {
      auth.token.and.returnValue('abc');
      router.url = '/app/itens';
      const status = falhar(`${api}/x`, 401);
      expect(status).toBe(401);
      expect(auth.sair).toHaveBeenCalledTimes(1);
      expect(router.navigate).toHaveBeenCalledWith(['/auth/login'], { queryParams: { motivo: 'sessao-expirada' } });
      expect(mensagens.exibir).not.toHaveBeenCalled();
    });

    it('sai mas nao redireciona em pagina publica', () => {
      auth.token.and.returnValue('abc');
      router.url = '/';
      falhar(`${api}/x`, 401);
      expect(auth.sair).toHaveBeenCalled();
      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('sai mas nao redireciona quando nao tinha token', () => {
      auth.token.and.returnValue(null);
      router.url = '/app';
      falhar(`${api}/x`, 401);
      expect(auth.sair).toHaveBeenCalled();
      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('401 de outro endereco nao desloga', () => {
      auth.token.and.returnValue('abc');
      falhar(`${environment.apiAuthUrl}/x`, 401);
      expect(auth.sair).not.toHaveBeenCalled();
    });
  });

  describe('aviso de erro', () => {
    it('erro 5xx mostra o aviso do servidor', () => {
      falhar(`${api}/x`, 500);
      expect(mensagens.exibir).toHaveBeenCalledWith('Houve um erro no servidor. Tente novamente mais tarde.', 'danger');
    });

    it('503 mostra aviso de indisponibilidade', () => {
      falhar(`${api}/x`, 503);
      expect(mensagens.exibir).toHaveBeenCalledWith('Serviço indisponível no momento. Tente de novo em instantes.', 'warning');
    });

    it('sem resposta (status 0) mostra aviso de conexao', () => {
      falhar(`${api}/x`, 0);
      expect(mensagens.exibir).toHaveBeenCalledWith(jasmine.stringContaining('Não foi possível conectar'), 'danger');
    });

    it('com SEM_AVISO_DE_ERRO nao mostra aviso e repassa o erro', () => {
      const status = falhar(`${api}/x`, 500, new HttpContext().set(SEM_AVISO_DE_ERRO, true));
      expect(status).toBe(500);
      expect(mensagens.exibir).not.toHaveBeenCalled();
    });

    it('erro 4xx (que nao 401) nao vira toast: a tela mostra o proprio aviso', () => {
      falhar(`${api}/x`, 422);
      expect(mensagens.exibir).not.toHaveBeenCalled();
    });

    it('no maximo um toast a cada 5 s', () => {
      jasmine.clock().install();
      try {
        jasmine.clock().mockDate(new Date(2026, 0, 1, 10, 0, 0));
        falhar(`${api}/a`, 500);
        falhar(`${api}/b`, 500);
        expect(mensagens.exibir).toHaveBeenCalledTimes(1);
        jasmine.clock().tick(5001);
        falhar(`${api}/c`, 500);
        expect(mensagens.exibir).toHaveBeenCalledTimes(2);
      } finally {
        jasmine.clock().uninstall();
      }
    });
  });
});

describe('rotaExigeLogin', () => {
  it('a area privada exige login', () => {
    ['/app', '/app/itens', '/app/itens/abc', '/app?x=1'].forEach((url) => expect(rotaExigeLogin(url)).withContext(url).toBeTrue());
  });

  it('as areas publicas e a query string nao exigem', () => {
    ['/', '/termos-uso', '/auth/login', '/appfake', ''].forEach((url) => expect(rotaExigeLogin(url)).withContext(url).toBeFalse());
    expect(rotaExigeLogin('/?x=/app')).toBeFalse();
  });
});
