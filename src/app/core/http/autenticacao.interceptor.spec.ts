import { HTTP_INTERCEPTORS, HttpClient } from '@angular/common/http';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../../environments/environment';
import { AutenticacaoService } from '../auth/autenticacao.service';
import { AutenticacaoInterceptor } from './autenticacao.interceptor';

describe('AutenticacaoInterceptor', () => {
  let http: HttpClient;
  let controle: HttpTestingController;
  let token: string | null;

  beforeEach(() => {
    token = null;
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        { provide: AutenticacaoService, useValue: { token: () => token } },
        { provide: HTTP_INTERCEPTORS, useClass: AutenticacaoInterceptor, multi: true },
      ],
    });
    http = TestBed.inject(HttpClient);
    controle = TestBed.inject(HttpTestingController);
  });

  afterEach(() => controle.verify());

  it('poe o Bearer quando ha token e a chamada e do backend', () => {
    token = 'abc';
    http.get(`${environment.apiUrl}/x`).subscribe();
    const req = controle.expectOne(`${environment.apiUrl}/x`);
    expect(req.request.headers.get('Authorization')).toBe('Bearer abc');
    req.flush({});
  });

  it('nao poe cabecalho quando nao ha token', () => {
    http.get(`${environment.apiUrl}/x`).subscribe();
    const req = controle.expectOne(`${environment.apiUrl}/x`);
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush({});
  });

  it('nao manda o token para outro endereco (auth ou terceiros)', () => {
    token = 'abc';
    http.get(`${environment.apiAuthUrl}/x`).subscribe();
    const req = controle.expectOne(`${environment.apiAuthUrl}/x`);
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush({});
  });

  it('nao sobrescreve um Authorization que a chamada ja traz', () => {
    token = 'antigo';
    http.get(`${environment.apiUrl}/x`, { headers: { Authorization: 'Bearer novo' } }).subscribe();
    const req = controle.expectOne(`${environment.apiUrl}/x`);
    expect(req.request.headers.get('Authorization')).toBe('Bearer novo');
    req.flush({});
  });
});
