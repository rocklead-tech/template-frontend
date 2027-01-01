import { RouterStateSnapshot, Router, UrlTree } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { Observable, of } from 'rxjs';

import { SessaoUsuario } from '../models/sessao-usuario.model';
import { AdminGuard } from './admin.guard';
import { AutenticacaoGuard } from './autenticacao.guard';
import { AutenticacaoService } from './autenticacao.service';
import { ROTA_INICIAL_PRIVADA } from './rota-inicial';

function resolver<T>(o: Observable<T>): T {
  let valor!: T;
  o.subscribe((v) => (valor = v));
  return valor;
}

const estado = (url: string) => ({ url }) as RouterStateSnapshot;
const sessao = { usuario: { id: 'id-1' }, admin: false, perfis: [], provedor: 'GOOGLE' } as unknown as SessaoUsuario;

describe('guards de rota', () => {
  let auth: jasmine.SpyObj<AutenticacaoService>;
  let router: Router;

  beforeEach(() => {
    auth = jasmine.createSpyObj<AutenticacaoService>('AutenticacaoService', ['sessaoPronta', 'definirRotaPosLogin', 'ehAdmin']);
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        { provide: AutenticacaoService, useValue: auth },
      ],
    });
    router = TestBed.inject(Router);
  });

  describe('AutenticacaoGuard', () => {
    it('deixa passar quem esta logado', () => {
      auth.sessaoPronta.and.returnValue(of(sessao));
      const r = resolver(TestBed.inject(AutenticacaoGuard).canActivate({}, estado('/app')));
      expect(r).toBeTrue();
      expect(auth.definirRotaPosLogin).not.toHaveBeenCalled();
    });

    it('sem sessao guarda o destino e redireciona para o login', () => {
      auth.sessaoPronta.and.returnValue(of(null));
      const r = resolver(TestBed.inject(AutenticacaoGuard).canActivate({}, estado('/app/itens')));
      expect(auth.definirRotaPosLogin).toHaveBeenCalledWith('/app/itens');
      expect(router.serializeUrl(r as UrlTree)).toBe('/auth/login');
    });
  });

  describe('AdminGuard', () => {
    it('deixa passar o admin', () => {
      auth.sessaoPronta.and.returnValue(of(sessao));
      auth.ehAdmin.and.returnValue(true);
      expect(resolver(TestBed.inject(AdminGuard).canActivate({}, estado('/app/admin')))).toBeTrue();
    });

    it('logado sem ser admin vai para a rota inicial', () => {
      auth.sessaoPronta.and.returnValue(of(sessao));
      auth.ehAdmin.and.returnValue(false);
      const r = resolver(TestBed.inject(AdminGuard).canActivate({}, estado('/app/admin')));
      expect(router.serializeUrl(r as UrlTree)).toBe(ROTA_INICIAL_PRIVADA);
      expect(auth.definirRotaPosLogin).not.toHaveBeenCalled();
    });

    it('sem sessao guarda o destino e vai para o login', () => {
      auth.sessaoPronta.and.returnValue(of(null));
      const r = resolver(TestBed.inject(AdminGuard).canActivate({}, estado('/app/admin')));
      expect(auth.definirRotaPosLogin).toHaveBeenCalledWith('/app/admin');
      expect(router.serializeUrl(r as UrlTree)).toBe('/auth/login');
    });
  });
});
