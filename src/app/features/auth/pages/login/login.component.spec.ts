import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { NEVER, of, throwError } from 'rxjs';

import { environment } from '../../../../../environments/environment';
import { AutenticacaoService } from '../../../../core/auth/autenticacao.service';
import { SessaoUsuario } from '../../../../core/models/sessao-usuario.model';
import { SharedModule } from '../../../../shared/shared.module';
import { FormasLoginService } from '../../services/formas-login.service';
import { LoginComponent, botaoDaForma } from './login.component';

describe('LoginComponent', () => {
  let auth: jasmine.SpyObj<AutenticacaoService>;
  let fixture: ComponentFixture<LoginComponent>;
  let router: Router;
  let formas: jasmine.SpyObj<FormasLoginService>;
  // A tela lê `environment.login`: cada teste liga o que precisa e o original volta no fim.
  const opcoesOriginais = { ...environment.login };

  afterEach(() => Object.assign(environment.login, opcoesOriginais));

  function criar(sessao: SessaoUsuario | null = null, motivo: string | null = null, lista?: ReturnType<FormasLoginService['listar']>): void {
    auth = jasmine.createSpyObj<AutenticacaoService>('AutenticacaoService', [
      'sessaoPronta',
      'consumirRotaPosLogin',
      'iniciarLogin',
    ]);
    auth.sessaoPronta.and.returnValue(of(sessao));
    auth.consumirRotaPosLogin.and.returnValue('/app/itens');
    formas = jasmine.createSpyObj<FormasLoginService>('FormasLoginService', ['listar']);
    formas.listar.and.returnValue(
      lista ?? of([
        { id: 'google', nome: 'Google', ativo: true },
        { id: 'meta', nome: 'Meta', ativo: true },
      ]),
    );
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, SharedModule],
      declarations: [LoginComponent],
      providers: [
        { provide: AutenticacaoService, useValue: auth },
        { provide: FormasLoginService, useValue: formas },
        { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: { get: () => motivo } } } },
      ],
    });
    router = TestBed.inject(Router);
    spyOn(router, 'navigateByUrl').and.resolveTo(true);
    fixture = TestBed.createComponent(LoginComponent);
    fixture.detectChanges();
  }

  const tela = () => fixture.nativeElement as HTMLElement;
  const botao = (texto: string): HTMLButtonElement | undefined =>
    Array.from(tela().querySelectorAll('button')).find((b) => (b.textContent ?? '').includes(texto));

  describe('botaoDaForma', () => {
    it('provedor conhecido usa o nome e o ícone próprios (meta aparece como Facebook)', () => {
      expect(botaoDaForma({ id: 'meta', nome: 'Meta', ativo: true })).toEqual({
        forma: 'meta',
        texto: 'Entrar com Facebook',
        icone: 'bi-facebook',
      });
      expect(botaoDaForma({ id: 'github', nome: 'qualquer', ativo: true }).icone).toBe('bi-github');
      expect(botaoDaForma({ id: 'microsoft', nome: 'qualquer', ativo: true }).texto).toBe('Entrar com Microsoft');
    });

    it('forma desconhecida usa o nome que veio do servico-autenticacao e um ícone genérico', () => {
      expect(botaoDaForma({ id: 'apple', nome: 'Apple', ativo: true })).toEqual({
        forma: 'apple',
        texto: 'Entrar com Apple',
        icone: 'bi-box-arrow-in-right',
      });
    });
  });

  it('mostra um botao por forma configurada (meta aparece como Facebook)', () => {
    criar();
    expect(botao('Entrar com Google')).toBeDefined();
    expect(botao('Entrar com Facebook')).toBeDefined();
  });

  it('o botao chama iniciarLogin com a forma', () => {
    criar();
    botao('Entrar com Facebook')!.click();
    expect(auth.iniciarLogin).toHaveBeenCalledOnceWith('meta');
  });

  it('enquanto as formas carregam, mostra o indicador e nenhum botão', () => {
    criar(null, null, NEVER);
    expect(tela().querySelector('.spinner-border')).not.toBeNull();
    expect(botao('Entrar com')).toBeUndefined();
  });

  it('auth fora do ar mostra o aviso com "Tentar de novo"', () => {
    criar(null, null, throwError(() => ({ status: 0 })));
    expect(tela().textContent).toContain('indisponível');
    botao('Tentar de novo')!.click();
    expect(formas.listar).toHaveBeenCalledTimes(2);
  });

  it('"Tentar de novo" com o serviço de volta mostra os botões', () => {
    criar(null, null, throwError(() => ({ status: 0 })));
    formas.listar.and.returnValue(of([{ id: 'google', nome: 'Google', ativo: true }]));

    botao('Tentar de novo')!.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.estado).toBe('pronto');
    expect(botao('Entrar com Google')).toBeDefined();
  });

  it('sessão expirada (?motivo=sessao-expirada) mostra o aviso', () => {
    criar(null, 'sessao-expirada');
    expect(tela().textContent).toContain('Sua sessão expirou. Entre novamente.');
  });

  it('sem motivo, não mostra o aviso de sessão expirada', () => {
    criar();
    expect(tela().textContent).not.toContain('Sua sessão expirou');
  });

  describe('opções do environment', () => {
    it('login.celular ligado mostra "Entrar pelo celular" apontando para /auth/celular', () => {
      environment.login.celular = true;
      criar();
      const link = Array.from(tela().querySelectorAll('a')).find((a) => a.textContent!.includes('Entrar pelo celular'));
      expect(link?.getAttribute('href')).toBe('/auth/celular');
    });

    it('login.celular desligado esconde o link do celular', () => {
      environment.login.celular = false;
      criar();
      expect(tela().textContent).not.toContain('Entrar pelo celular');
    });

    it('login.contaDeTeste ligado mostra o botão que entra pela forma "interno"', () => {
      environment.login.contaDeTeste = true;
      criar();
      botao('Entrar com conta de teste')!.click();
      expect(auth.iniciarLogin).toHaveBeenCalledOnceWith('interno');
    });

    it('login.contaDeTeste desligado esconde o botão da conta de teste', () => {
      environment.login.contaDeTeste = false;
      criar();
      expect(botao('Entrar com conta de teste')).toBeUndefined();
    });

    it('nenhuma forma (sem provedor, sem celular e sem conta de teste) avisa que nada está configurado', () => {
      environment.login.celular = false;
      environment.login.contaDeTeste = false;
      criar(null, null, of([]));
      expect(fixture.componentInstance.semNenhumaForma).toBeTrue();
      expect(tela().textContent).toContain('Nenhuma forma de entrar está configurada');
    });

    it('sem provedor, mas com outra opção ligada, não mostra o aviso de nenhuma forma', () => {
      environment.login.celular = true;
      environment.login.contaDeTeste = false;
      criar(null, null, of([]));
      expect(fixture.componentInstance.semNenhumaForma).toBeFalse();
      expect(tela().textContent).not.toContain('Nenhuma forma de entrar');
    });
  });

  it('quem ja tem sessao segue para o destino guardado', () => {
    criar({ usuario: { id: 'id-1' } } as unknown as SessaoUsuario);
    expect(router.navigateByUrl).toHaveBeenCalledWith('/app/itens');
  });

  it('sem sessao fica na tela de login', () => {
    criar();
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });
});
