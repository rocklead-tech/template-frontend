import { DOCUMENT } from '@angular/common';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed, fakeAsync, flushMicrotasks } from '@angular/core/testing';

import { environment } from '../../../environments/environment';
import { SessaoUsuario } from '../models/sessao-usuario.model';
import { AutenticacaoService } from './autenticacao.service';
import { ROTA_INICIAL_PRIVADA } from './rota-inicial';

const CHAVE_TOKEN = 'template.token';
const CHAVE_POS_LOGIN = 'template.posLogin';
const api = environment.apiUrl;
const auth = environment.apiAuthUrl;

function sessao(admin = false): SessaoUsuario {
  return { usuario: { id: 'id-7', nome: 'Ana' } as SessaoUsuario['usuario'], admin, perfis: [], provedor: 'GOOGLE' };
}

function envelope<T>(dado: T) {
  return { dados: [dado], paginacao: {}, mensagem: 'ok' };
}

describe('AutenticacaoService', () => {
  let controle: HttpTestingController;
  const documentoFalso = { location: { href: '' } } as Document;

  function criar(): AutenticacaoService {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      // Documento falso: o teste confere o endereco sem navegar a pagina do karma.
      providers: [{ provide: DOCUMENT, useValue: documentoFalso }],
    });
    controle = TestBed.inject(HttpTestingController);
    return TestBed.inject(AutenticacaoService);
  }

  beforeEach(() => {
    localStorage.clear();
    documentoFalso.location.href = '';
  });
  afterEach(() => {
    controle.verify();
    localStorage.clear();
  });

  describe('sem token salvo', () => {
    it('comeca sem sessao e nao chama o backend', () => {
      const s = criar();
      expect(s.token()).toBeNull();
      expect(s.estaLogado()).toBeFalse();
      expect(s.usuario()).toBeNull();
      expect(s.ehAdmin()).toBeFalse();
    });

    it('sessaoPronta devolve null sem chamar o backend', (done) => {
      const s = criar();
      s.sessaoPronta().subscribe((v) => {
        expect(v).toBeNull();
        done();
      });
    });

    it('validarTokenAtual sem token devolve null', (done) => {
      const s = criar();
      s.validarTokenAtual().subscribe((v) => {
        expect(v).toBeNull();
        done();
      });
    });
  });

  describe('com token salvo', () => {
    it('valida o token ao iniciar e publica a sessao', fakeAsync(() => {
      localStorage.setItem(CHAVE_TOKEN, 'abc');
      const s = criar();
      flushMicrotasks();
      const req = controle.expectOne(`${api}/autenticacao/logado`);
      expect(req.request.method).toBe('GET');
      req.flush(envelope(sessao(true)));
      expect(s.estaLogado()).toBeTrue();
      expect(s.ehAdmin()).toBeTrue();
      expect(s.usuario()?.nome).toBe('Ana');
    }));

    it('chamadas simultaneas compartilham o mesmo pedido', fakeAsync(() => {
      localStorage.setItem(CHAVE_TOKEN, 'abc');
      const s = criar();
      flushMicrotasks();
      let a: SessaoUsuario | null = null;
      let b: SessaoUsuario | null = null;
      s.sessaoPronta().subscribe((v) => (a = v));
      s.sessaoPronta().subscribe((v) => (b = v));
      controle.expectOne(`${api}/autenticacao/logado`).flush(envelope(sessao()));
      expect(a).not.toBeNull();
      expect(b).not.toBeNull();
    }));

    it('401 na validacao limpa o token e fica sem sessao', fakeAsync(() => {
      localStorage.setItem(CHAVE_TOKEN, 'vencido');
      const s = criar();
      flushMicrotasks();
      controle.expectOne(`${api}/autenticacao/logado`).flush({}, { status: 401, statusText: 'Unauthorized' });
      expect(s.token()).toBeNull();
      expect(s.estaLogado()).toBeFalse();
    }));

    it('erro que nao e 401 mantem o token e fica sem sessao', fakeAsync(() => {
      localStorage.setItem(CHAVE_TOKEN, 'abc');
      const s = criar();
      flushMicrotasks();
      controle.expectOne(`${api}/autenticacao/logado`).flush({}, { status: 500, statusText: 'Erro' });
      expect(s.token()).toBe('abc');
      expect(s.estaLogado()).toBeFalse();
    }));

    it('sessaoPronta devolve a sessao ja carregada sem nova chamada', fakeAsync(() => {
      localStorage.setItem(CHAVE_TOKEN, 'abc');
      const s = criar();
      flushMicrotasks();
      controle.expectOne(`${api}/autenticacao/logado`).flush(envelope(sessao()));
      let v: SessaoUsuario | null = null;
      s.sessaoPronta().subscribe((x) => (v = x));
      expect(v).not.toBeNull();
    }));
  });

  describe('processarCallback', () => {
    it('envia os parametros ao auth e devolve o token', (done) => {
      const s = criar();
      s.processarCallback({ code: 'xyz', state: '1' }).subscribe((token) => {
        expect(token).toBe('tk');
        done();
      });
      const req = controle.expectOne(`${auth}/processar-callback`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ code: 'xyz', state: '1' });
      req.flush({ token: 'tk' });
    });
  });

  describe('completarLoginComToken', () => {
    it('guarda o token, chama /logar com o Bearer e publica a sessao', (done) => {
      const s = criar();
      s.completarLoginComToken('novo').subscribe((r) => {
        expect(r?.usuario.id).toBe('id-7');
        expect(s.estaLogado()).toBeTrue();
        expect(s.token()).toBe('novo');
        done();
      });
      const req = controle.expectOne(`${api}/autenticacao/logar`);
      expect(req.request.method).toBe('POST');
      expect(req.request.headers.get('Authorization')).toBe('Bearer novo');
      req.flush(envelope(sessao()));
    });

    it('erro limpa o token e repassa o erro', (done) => {
      const s = criar();
      s.completarLoginComToken('ruim').subscribe({
        error: (e) => {
          expect(e.status).toBe(401);
          expect(s.token()).toBeNull();
          expect(s.estaLogado()).toBeFalse();
          done();
        },
      });
      controle.expectOne(`${api}/autenticacao/logar`).flush({}, { status: 401, statusText: 'Unauthorized' });
    });

    it('resposta sem dados devolve null', (done) => {
      const s = criar();
      s.completarLoginComToken('t').subscribe((r) => {
        expect(r).toBeNull();
        done();
      });
      controle.expectOne(`${api}/autenticacao/logar`).flush({ dados: [], paginacao: {}, mensagem: '' });
    });
  });

  describe('sair', () => {
    it('chama o backend e o auth, limpa token e destino do aparelho', () => {
      localStorage.setItem(CHAVE_POS_LOGIN, JSON.stringify({ rota: '/app/itens', em: Date.now() }));
      const s = criar();
      localStorage.setItem(CHAVE_TOKEN, 'abc');

      s.sair();

      const sairBackend = controle.expectOne(`${api}/autenticacao/sair`);
      expect(sairBackend.request.headers.get('Authorization')).toBe('Bearer abc');
      const sairAuth = controle.expectOne(`${auth}/sair`);
      expect(sairAuth.request.body).toEqual({ token: 'abc' });
      expect(s.token()).toBeNull();
      expect(localStorage.getItem(CHAVE_POS_LOGIN)).toBeNull();
      expect(s.estaLogado()).toBeFalse();
      sairBackend.flush({});
      sairAuth.flush({});
    });

    it('erro em qualquer chamada nao impede sair', () => {
      const s = criar();
      localStorage.setItem(CHAVE_TOKEN, 'abc');
      s.sair();
      controle.expectOne(`${api}/autenticacao/sair`).flush({}, { status: 500, statusText: 'Erro' });
      controle.expectOne(`${auth}/sair`).flush({}, { status: 500, statusText: 'Erro' });
      expect(s.token()).toBeNull();
    });

    it('sem token nao chama ninguem', () => {
      const s = criar();
      s.sair();
      expect(s.estaLogado()).toBeFalse();
    });
  });

  describe('login pelo auth', () => {
    const redirect = encodeURIComponent(environment.redirectAposLogin);
    const base = `${auth}/auth?id=${environment.aplicativoId}`;

    ['google', 'meta', 'github', 'microsoft', 'interno'].forEach((forma) => {
      it(`iniciarLogin(${forma}) navega ao auth com a forma e o redirect codificado`, () => {
        criar().iniciarLogin(forma);
        expect(documentoFalso.location.href).toBe(`${base}&forma=${forma}&redirect=${redirect}`);
      });
    });

    it('guarda o destino para depois do callback', () => {
      const s = criar();
      s.iniciarLogin('google', '/app/itens');
      expect(s.consumirRotaPosLogin()).toBe('/app/itens');
    });

    it('sem destino nao grava nada no localStorage', () => {
      criar().iniciarLogin('google');
      expect(localStorage.getItem(CHAVE_POS_LOGIN)).toBeNull();
    });
  });

  describe('destino pos-login', () => {
    it('devolve o destino gravado e o consome (so vale uma vez)', () => {
      const s = criar();
      s.definirRotaPosLogin('/app/itens');
      expect(s.consumirRotaPosLogin()).toBe('/app/itens');
      expect(s.consumirRotaPosLogin()).toBe(ROTA_INICIAL_PRIVADA);
      expect(localStorage.getItem(CHAVE_POS_LOGIN)).toBeNull();
    });

    it('sem destino gravado vai para a rota inicial', () => {
      expect(criar().consumirRotaPosLogin()).toBe(ROTA_INICIAL_PRIVADA);
    });

    it('destino com mais de 15 min e ignorado', () => {
      const s = criar();
      const vencido = Date.now() - 15 * 60 * 1000 - 1;
      localStorage.setItem(CHAVE_POS_LOGIN, JSON.stringify({ rota: '/app/outra', em: vencido }));
      expect(s.consumirRotaPosLogin()).toBe(ROTA_INICIAL_PRIVADA);
    });

    it('destino dentro dos 15 min vale', () => {
      const s = criar();
      localStorage.setItem(CHAVE_POS_LOGIN, JSON.stringify({ rota: '/app/outra', em: Date.now() - 14 * 60 * 1000 }));
      expect(s.consumirRotaPosLogin()).toBe('/app/outra');
    });

    ['https://evil.com', '//evil.com', 'app', 'javascript:alert(1)'].forEach((rota) => {
      it(`destino externo ou invalido (${rota}) e ignorado`, () => {
        const s = criar();
        localStorage.setItem(CHAVE_POS_LOGIN, JSON.stringify({ rota, em: Date.now() }));
        expect(s.consumirRotaPosLogin()).toBe(ROTA_INICIAL_PRIVADA);
      });
    });

    it('conteudo corrompido no storage e ignorado', () => {
      const s = criar();
      localStorage.setItem(CHAVE_POS_LOGIN, '{nao-e-json');
      expect(s.consumirRotaPosLogin()).toBe(ROTA_INICIAL_PRIVADA);
      localStorage.setItem(CHAVE_POS_LOGIN, JSON.stringify({ rota: '/x' }));
      expect(s.consumirRotaPosLogin()).toBe(ROTA_INICIAL_PRIVADA);
    });
  });
});
