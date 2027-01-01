import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError } from 'rxjs';

import { AutenticacaoService } from '../../../../core/auth/autenticacao.service';
import { SessaoUsuario } from '../../../../core/models/sessao-usuario.model';
import { SharedModule } from '../../../../shared/shared.module';
import { LoginCelularService } from '../../services/login-celular.service';
import { LoginCelularComponent } from './login-celular.component';

const sessao = { usuario: { id: 'id-1' }, admin: false, perfis: [], provedor: 'CELULAR' } as unknown as SessaoUsuario;

describe('LoginCelularComponent', () => {
  let celular: jasmine.SpyObj<LoginCelularService>;
  let auth: jasmine.SpyObj<AutenticacaoService>;
  let router: Router;
  let fixture: ComponentFixture<LoginCelularComponent>;
  let c: LoginCelularComponent;

  beforeEach(() => {
    celular = jasmine.createSpyObj<LoginCelularService>('LoginCelularService', ['pedirCodigo', 'entrar']);
    auth = jasmine.createSpyObj<AutenticacaoService>('AutenticacaoService', ['consumirRotaPosLogin']);
    auth.consumirRotaPosLogin.and.returnValue('/app/itens');
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, SharedModule],
      declarations: [LoginCelularComponent],
      providers: [
        { provide: LoginCelularService, useValue: celular },
        { provide: AutenticacaoService, useValue: auth },
      ],
    });
    router = TestBed.inject(Router);
    spyOn(router, 'navigateByUrl').and.resolveTo(true);
    fixture = TestBed.createComponent(LoginCelularComponent);
    c = fixture.componentInstance;
    fixture.detectChanges();
  });

  const preencherDados = () => c.dados.setValue({ nome: 'Ana', telefone: '(11) 99999-0000' });
  const el = () => fixture.nativeElement as HTMLElement;

  describe('pedir o codigo', () => {
    it('formulario invalido nao envia e marca os campos', () => {
      c.enviarCodigo();
      expect(celular.pedirCodigo).not.toHaveBeenCalled();
      expect(c.dados.controls.nome.touched).toBeTrue();
      expect(c.etapa).toBe('dados');
    });

    it('telefone curto demais e invalido', () => {
      c.dados.setValue({ nome: 'Ana', telefone: '1234' });
      c.enviarCodigo();
      expect(celular.pedirCodigo).not.toHaveBeenCalled();
    });

    it('submit do formulario sem preencher nao envia (o formulario tem [formGroup])', () => {
      (el().querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
      expect(celular.pedirCodigo).not.toHaveBeenCalled();
    });

    it('formulario valido pede o codigo, vai para a etapa do codigo e mostra o aviso', fakeAsync(() => {
      celular.pedirCodigo.and.returnValue(of({ mensagem: 'Codigo enviado', reenviarEmSegundos: 30 }));
      preencherDados();
      c.enviarCodigo();
      fixture.detectChanges();
      expect(celular.pedirCodigo).toHaveBeenCalledWith('(11) 99999-0000');
      expect(c.etapa).toBe('codigo');
      expect(c.reenviarEm).toBe(30);
      expect(el().textContent).toContain('Codigo enviado');
      tick(2000);
      expect(c.reenviarEm).toBe(28);
      fixture.destroy();
    }));

    it('erro do auth mostra a mensagem e continua na etapa dos dados', () => {
      celular.pedirCodigo.and.returnValue(throwError(() => ({ status: 422, error: { mensagem: 'Numero invalido' } })));
      preencherDados();
      c.enviarCodigo();
      expect(c.erro).toBe('Numero invalido');
      expect(c.etapa).toBe('dados');
      expect(c.enviando).toBeFalse();
    });

    it('429 inicia a contagem para pedir de novo', fakeAsync(() => {
      celular.pedirCodigo.and.returnValue(throwError(() => ({ status: 429, error: { mensagem: 'Muitos pedidos', segundos: 45 } })));
      preencherDados();
      c.enviarCodigo();
      expect(c.reenviarEm).toBe(45);
      fixture.destroy();
    }));
  });

  describe('entrar com o codigo', () => {
    beforeEach(() => {
      c.etapa = 'codigo';
      preencherDados();
    });

    it('codigo invalido nao envia', () => {
      c.codigo.setValue('12ab');
      c.entrar();
      expect(celular.entrar).not.toHaveBeenCalled();
      expect(c.codigo.touched).toBeTrue();
    });

    it('codigo com 6 digitos entra e vai ao destino pos-login', () => {
      celular.entrar.and.returnValue(of(sessao));
      auth.consumirRotaPosLogin.and.returnValue('/app/outra');
      c.codigo.setValue('123456');
      c.entrar();
      expect(celular.entrar).toHaveBeenCalledWith('(11) 99999-0000', '123456', 'Ana');
      expect(router.navigateByUrl).toHaveBeenCalledWith('/app/outra');
    });

    it('sessao nula mostra erro e nao navega', () => {
      celular.entrar.and.returnValue(of(null));
      c.codigo.setValue('123456');
      c.entrar();
      expect(c.erro).toBe('Não foi possível entrar. Tente de novo.');
      expect(router.navigateByUrl).not.toHaveBeenCalled();
    });

    it('codigo recusado mostra a mensagem do auth e nao navega', () => {
      celular.entrar.and.returnValue(throwError(() => ({ error: { mensagem: 'Codigo incorreto' } })));
      c.codigo.setValue('123456');
      c.entrar();
      expect(c.erro).toBe('Codigo incorreto');
      expect(c.enviando).toBeFalse();
      expect(router.navigateByUrl).not.toHaveBeenCalled();
    });
  });

  it('o link de volta leva ao login', () => {
    const link = el().querySelector('a[routerLink="/auth/login"], a[href="/auth/login"]') as HTMLAnchorElement | null;
    expect(el().textContent).toContain('Prefere outra forma de entrar?');
    expect(link?.textContent).toContain('Voltar às outras formas de entrar');
  });

  it('trocar o numero volta para a etapa dos dados e limpa o codigo de desenvolvimento', () => {
    c.etapa = 'codigo';
    c.codigoDev = '000000';
    c.trocarNumero();
    expect(c.etapa).toBe('dados');
    expect(c.codigoDev).toBe('');
  });
});
