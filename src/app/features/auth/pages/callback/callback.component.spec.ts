import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError } from 'rxjs';

import { AutenticacaoService } from '../../../../core/auth/autenticacao.service';
import { SessaoUsuario } from '../../../../core/models/sessao-usuario.model';
import { SharedModule } from '../../../../shared/shared.module';
import { CallbackComponent } from './callback.component';

const sessao = { usuario: { id: 'id-1' }, admin: false, perfis: [], provedor: 'GOOGLE' } as unknown as SessaoUsuario;

describe('CallbackComponent', () => {
  let auth: jasmine.SpyObj<AutenticacaoService>;
  let router: Router;
  let fixture: ComponentFixture<CallbackComponent>;

  function abrir(query: Record<string, string>): HTMLElement {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, SharedModule],
      declarations: [CallbackComponent],
      providers: [
        { provide: AutenticacaoService, useValue: auth },
        { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: convertToParamMap(query) } } },
      ],
    });
    router = TestBed.inject(Router);
    spyOn(router, 'navigateByUrl').and.resolveTo(true);
    fixture = TestBed.createComponent(CallbackComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  beforeEach(() => {
    auth = jasmine.createSpyObj<AutenticacaoService>('AutenticacaoService', ['processarCallback', 'completarLoginComToken', 'consumirRotaPosLogin']);
    auth.consumirRotaPosLogin.and.returnValue('/app/itens');
  });

  describe('sucesso', () => {
    it('com token direto monta a sessao e leva ao destino pos-login', () => {
      auth.completarLoginComToken.and.returnValue(of(sessao));
      abrir({ token: 'tk' });
      expect(auth.processarCallback).not.toHaveBeenCalled();
      expect(auth.completarLoginComToken).toHaveBeenCalledWith('tk');
      expect(router.navigateByUrl).toHaveBeenCalledWith('/app/itens', { replaceUrl: true });
    });

    it('com o codigo do auth troca por um token e entao completa o login', () => {
      auth.processarCallback.and.returnValue(of('tk2'));
      auth.completarLoginComToken.and.returnValue(of(sessao));
      abrir({ code: 'abc', state: 's' });
      expect(auth.processarCallback).toHaveBeenCalledWith({ code: 'abc', state: 's' });
      expect(auth.completarLoginComToken).toHaveBeenCalledWith('tk2');
      expect(router.navigateByUrl).toHaveBeenCalledWith('/app/itens', { replaceUrl: true });
    });
  });

  describe('erro', () => {
    it('error=access_denied mostra que a pessoa cancelou, sem chamar o auth nem o backend', () => {
      const el = abrir({ error: 'access_denied', error_description: 'x', state: 's' });
      expect(el.textContent).toContain('Você cancelou o login. Escolha outra forma de entrar ou tente de novo.');
      expect(el.querySelector('[role="alert"]')).not.toBeNull();
      expect(el.textContent).toContain('Voltar para o login');
      expect(el.querySelector('a[href="/auth/login"]')).not.toBeNull();
      expect(auth.processarCallback).not.toHaveBeenCalled();
      expect(auth.completarLoginComToken).not.toHaveBeenCalled();
      expect(router.navigateByUrl).not.toHaveBeenCalled();
    });

    it('outro error mostra a mensagem generica, sem chamar o auth nem o backend', () => {
      const el = abrir({ error: 'server_error' });
      expect(el.textContent).toContain('O login não foi concluído. Tente de novo ou escolha outra forma de entrar.');
      expect(el.textContent).not.toContain('cancelou');
      expect(el.querySelector('a[href="/auth/login"]')).not.toBeNull();
      expect(auth.processarCallback).not.toHaveBeenCalled();
      expect(auth.completarLoginComToken).not.toHaveBeenCalled();
    });

    it('error vence um token na mesma URL', () => {
      const el = abrir({ error: 'access_denied', token: 'tk' });
      expect(el.textContent).toContain('Você cancelou o login.');
      expect(auth.completarLoginComToken).not.toHaveBeenCalled();
    });
    it('retorno sem dados mostra a mensagem e o link para o login, sem chamar ninguem', () => {
      const el = abrir({});
      expect(el.textContent).toContain('O retorno do login veio sem dados. Tente entrar de novo.');
      expect(el.querySelector('a[href="/auth/login"]')).not.toBeNull();
      expect(auth.processarCallback).not.toHaveBeenCalled();
      expect(router.navigateByUrl).not.toHaveBeenCalled();
    });

    it('falha do backend mostra a mensagem dele e nao navega', () => {
      auth.completarLoginComToken.and.returnValue(throwError(() => ({ error: { mensagem: 'Conta bloqueada' } })));
      const el = abrir({ token: 'tk' });
      expect(el.textContent).toContain('Conta bloqueada');
      expect(el.querySelector('[role="alert"]')).not.toBeNull();
      expect(router.navigateByUrl).not.toHaveBeenCalled();
    });

    it('falha sem mensagem mostra o texto padrao', () => {
      auth.completarLoginComToken.and.returnValue(throwError(() => ({ status: 500 })));
      const el = abrir({ token: 'tk' });
      expect(el.textContent).toContain('Não foi possível concluir o login. Tente de novo.');
    });

    it('troca do codigo recusada pelo auth mostra o erro', () => {
      auth.processarCallback.and.returnValue(throwError(() => ({ error: { mensagem: 'Codigo expirado' } })));
      const el = abrir({ code: 'abc' });
      expect(el.textContent).toContain('Codigo expirado');
      expect(auth.completarLoginComToken).not.toHaveBeenCalled();
    });

    it('sessao nula mostra erro e nao navega', () => {
      auth.completarLoginComToken.and.returnValue(of(null));
      const el = abrir({ token: 'tk' });
      expect(el.textContent).toContain('Não foi possível concluir o login. Tente de novo.');
      expect(router.navigateByUrl).not.toHaveBeenCalled();
    });
  });
});
