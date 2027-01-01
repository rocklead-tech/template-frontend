import { HTTP_INTERCEPTORS, HttpClient, HttpContext } from '@angular/common/http';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';

import { CarregamentoGlobalService } from '../services/carregamento-global.service';
import { CarregamentoGlobalInterceptor, SEM_CARREGAMENTO_GLOBAL } from './carregamento-global.interceptor';

describe('CarregamentoGlobalInterceptor', () => {
  let http: HttpClient;
  let controle: HttpTestingController;
  let bloqueado: boolean;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ provide: HTTP_INTERCEPTORS, useClass: CarregamentoGlobalInterceptor, multi: true }],
    });
    http = TestBed.inject(HttpClient);
    controle = TestBed.inject(HttpTestingController);
    bloqueado = false;
    TestBed.inject(CarregamentoGlobalService).bloqueado$.subscribe((v) => (bloqueado = v));
  });

  afterEach(() => controle.verify());

  ['POST', 'PUT', 'PATCH', 'DELETE'].forEach((metodo) => {
    it(`${metodo} bloqueia a tela ate a resposta`, () => {
      http.request(metodo, '/x', { body: {} }).subscribe();
      expect(bloqueado).toBeTrue();
      controle.expectOne('/x').flush({});
      expect(bloqueado).toBeFalse();
    });
  });

  ['GET', 'HEAD'].forEach((metodo) => {
    it(`${metodo} nao bloqueia`, () => {
      http.request(metodo, '/x').subscribe();
      expect(bloqueado).toBeFalse();
      controle.expectOne('/x').flush({});
    });
  });

  it('gravacao com SEM_CARREGAMENTO_GLOBAL nao bloqueia', () => {
    http.post('/x', {}, { context: new HttpContext().set(SEM_CARREGAMENTO_GLOBAL, true) }).subscribe();
    expect(bloqueado).toBeFalse();
    controle.expectOne('/x').flush({});
  });

  it('erro da gravacao libera a tela', () => {
    http.post('/x', {}).subscribe({ error: () => undefined });
    expect(bloqueado).toBeTrue();
    controle.expectOne('/x').flush({}, { status: 500, statusText: 'Erro' });
    expect(bloqueado).toBeFalse();
  });

  it('cancelamento libera a tela', () => {
    const sub = http.post('/x', {}).subscribe();
    sub.unsubscribe();
    expect(bloqueado).toBeFalse();
    expect(controle.expectOne('/x').cancelled).toBeTrue();
  });

  it('trava de 120 s libera sozinha e avisa sem a query string', fakeAsync(() => {
    const aviso = spyOn(console, 'warn');
    http.post('/rota?token=segredo', {}).subscribe();
    tick(120_000);
    expect(bloqueado).toBeFalse();
    const mensagem = String(aviso.calls.mostRecent().args[0]);
    expect(mensagem).toContain('POST /rota');
    expect(mensagem).not.toContain('segredo');
    controle.expectOne('/rota?token=segredo').flush({});
  }));
});
