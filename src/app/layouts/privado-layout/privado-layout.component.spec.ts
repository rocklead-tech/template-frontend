import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { BehaviorSubject } from 'rxjs';

import { AutenticacaoService } from '../../core/auth/autenticacao.service';
import { ROTA_INICIAL_PRIVADA } from '../../core/auth/rota-inicial';
import { SessaoUsuario } from '../../core/models/sessao-usuario.model';
import { Usuario } from '../../core/models/usuario.model';
import { SharedModule } from '../../shared/shared.module';
import { MENU_PRIVADO, PrivadoLayoutComponent } from './privado-layout.component';

function usuario(parcial: Partial<Usuario> = {}): Usuario {
  return { id: 'id-1', nome: 'Ana', sobrenome: 'Souza', email: 'ana@exemplo.com', foto: null, ...parcial };
}
function sessaoDe(u: Usuario, parcial: Partial<SessaoUsuario> = {}): SessaoUsuario {
  return { usuario: u, perfis: [], admin: false, provedor: 'GOOGLE', ...parcial };
}

describe('PrivadoLayoutComponent', () => {
  let sessao$: BehaviorSubject<SessaoUsuario | null>;
  let auth: { sessao$: BehaviorSubject<SessaoUsuario | null>; sair: jasmine.Spy };
  let fixture: ComponentFixture<PrivadoLayoutComponent>;
  let componente: PrivadoLayoutComponent;
  let router: Router;

  beforeEach(() => {
    sessao$ = new BehaviorSubject<SessaoUsuario | null>(sessaoDe(usuario()));
    auth = { sessao$, sair: jasmine.createSpy('sair') };
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, SharedModule],
      declarations: [PrivadoLayoutComponent],
      providers: [{ provide: AutenticacaoService, useValue: auth }],
    });
    router = TestBed.inject(Router);
    // Os links do menu navegam ao clicar; aqui só importa o que a tela faz com a gaveta.
    spyOn(router, 'navigateByUrl').and.resolveTo(true);
    fixture = TestBed.createComponent(PrivadoLayoutComponent);
    componente = fixture.componentInstance;
    fixture.detectChanges();
  });

  const tela = () => fixture.nativeElement as HTMLElement;
  const nomeNoTopo = () => tela().querySelector<HTMLElement>('.topo-app__nome');
  const papelNoTopo = () => tela().querySelector<HTMLElement>('.topo-app__papel');
  const botaoSair = () => tela().querySelector<HTMLButtonElement>('button[aria-label="Sair"]')!;
  const hamburguer = () => tela().querySelector<HTMLButtonElement>('button.topo-app__menu')!;
  const botaoMais = () => tela().querySelector<HTMLButtonElement>('.barra-baixo button.barra-baixo__item')!;
  const lateral = () => tela().querySelector<HTMLElement>('#menu-lateral')!;
  const fundo = () => tela().querySelector<HTMLElement>('.lateral-app__fundo');

  function entrarCom(s: SessaoUsuario | null): void {
    sessao$.next(s);
    fixture.detectChanges();
  }

  function abrirGaveta(): void {
    hamburguer().click();
    fixture.detectChanges();
  }

  function esperarGavetaFechada(): void {
    expect(componente.menuAberto).toBeFalse();
    expect(lateral().classList).not.toContain('lateral-app--aberta');
    expect(fundo()).toBeNull();
    expect(hamburguer().getAttribute('aria-expanded')).toBe('false');
  }

  it('o menu principal tem um link por item de MENU_PRIVADO', () => {
    const links = Array.from(tela().querySelectorAll<HTMLAnchorElement>('nav.links a'));
    expect(links.map((a) => a.textContent!.trim())).toEqual(MENU_PRIVADO.map((i) => i.rotulo));
    expect(links.map((a) => a.getAttribute('href'))).toEqual(MENU_PRIVADO.map((i) => i.rota));
  });

  it('a barra de baixo tem um atalho por item de MENU_PRIVADO e o botão "Mais"', () => {
    const atalhos = Array.from(tela().querySelectorAll<HTMLAnchorElement>('.barra-baixo a.barra-baixo__item'));
    expect(atalhos.map((a) => a.getAttribute('href'))).toEqual(MENU_PRIVADO.map((i) => i.rota));
    expect(botaoMais().textContent!.trim()).toBe('Mais');
  });

  it('a marca leva à rota inicial da área logada e o pé do menu volta ao site', () => {
    expect(tela().querySelector('a.topo-app__marca')!.getAttribute('href')).toBe(ROTA_INICIAL_PRIVADA);
    expect(tela().querySelector('.lateral-app__pe a')!.getAttribute('href')).toBe('/');
  });

  describe('usuário no topo', () => {
    it('mostra o nome (e as iniciais para a tela estreita), com o e-mail na dica', () => {
      const nome = nomeNoTopo()!;
      expect(nome.querySelector('.d-sm-inline')!.textContent).toBe('Ana');
      expect(nome.querySelector('.d-sm-none')!.textContent).toBe('AS');
      expect(nome.getAttribute('title')).toBe('ana@exemplo.com');
    });

    it('sem e-mail, a dica do nome mostra o nome', () => {
      entrarCom(sessaoDe(usuario({ email: null })));

      expect(nomeNoTopo()!.getAttribute('title')).toBe('Ana');
    });

    it('sem sessão, o nome e o papel não aparecem', () => {
      entrarCom(sessaoDe(usuario(), { admin: true }));
      expect(nomeNoTopo()).not.toBeNull();
      expect(papelNoTopo()).not.toBeNull();

      entrarCom(null);

      expect(nomeNoTopo()).toBeNull();
      expect(papelNoTopo()).toBeNull();
    });

    it('o badge do papel mostra o que papel() devolve', () => {
      entrarCom(sessaoDe(usuario(), { perfis: ['GERENTE'] }));

      expect(papelNoTopo()!.textContent).toBe('GERENTE');
    });

    it('sem papel, o badge do papel não aparece', () => {
      expect(papelNoTopo()).toBeNull();
    });

    it('"Sair" encerra a sessão e volta ao site', () => {
      const navegar = spyOn(router, 'navigate').and.resolveTo(true);

      botaoSair().click();

      expect(auth.sair).toHaveBeenCalledTimes(1);
      expect(navegar).toHaveBeenCalledOnceWith(['/']);
    });
  });

  describe('papel()', () => {
    it('admin mostra "ADMIN", mesmo com perfis', () => {
      expect(componente.papel(sessaoDe(usuario(), { admin: true, perfis: ['GERENTE'] }))).toBe('ADMIN');
    });

    it('sem admin, mostra o primeiro perfil', () => {
      expect(componente.papel(sessaoDe(usuario(), { perfis: ['GERENTE', 'VENDEDOR'] }))).toBe('GERENTE');
    });

    it('sem admin e sem perfil, devolve texto vazio', () => {
      expect(componente.papel(sessaoDe(usuario(), { perfis: [] }))).toBe('');
    });
  });

  describe('gaveta do menu (celular)', () => {
    it('começa fechada', () => {
      esperarGavetaFechada();
    });

    it('o hambúrguer abre a gaveta, mostra o fundo e marca aria-expanded', () => {
      abrirGaveta();

      expect(componente.menuAberto).toBeTrue();
      expect(lateral().classList).toContain('lateral-app--aberta');
      expect(fundo()).not.toBeNull();
      expect(hamburguer().getAttribute('aria-expanded')).toBe('true');
      expect(botaoMais().getAttribute('aria-expanded')).toBe('true');
    });

    it('o hambúrguer e o "Mais" apontam para o menu lateral', () => {
      expect(hamburguer().getAttribute('aria-controls')).toBe('menu-lateral');
      expect(botaoMais().getAttribute('aria-controls')).toBe('menu-lateral');
    });

    it('o hambúrguer de novo fecha a gaveta', () => {
      abrirGaveta();

      abrirGaveta();

      esperarGavetaFechada();
    });

    it('o "Mais" da barra de baixo abre a gaveta', () => {
      botaoMais().click();
      fixture.detectChanges();

      expect(componente.menuAberto).toBeTrue();
      expect(hamburguer().getAttribute('aria-expanded')).toBe('true');
    });

    it('tocar no fundo escuro fecha a gaveta', () => {
      abrirGaveta();

      fundo()!.click();
      fixture.detectChanges();

      esperarGavetaFechada();
    });

    it('escolher um item do menu fecha a gaveta', () => {
      abrirGaveta();

      tela().querySelector<HTMLAnchorElement>('nav.links a')!.click();
      fixture.detectChanges();

      esperarGavetaFechada();
    });

    it('"Ir para o site" fecha a gaveta', () => {
      abrirGaveta();

      tela().querySelector<HTMLAnchorElement>('.lateral-app__pe a')!.click();
      fixture.detectChanges();

      esperarGavetaFechada();
    });

    it('um atalho da barra de baixo fecha a gaveta', () => {
      abrirGaveta();

      tela().querySelector<HTMLAnchorElement>('.barra-baixo a.barra-baixo__item')!.click();
      fixture.detectChanges();

      esperarGavetaFechada();
    });

    it('Esc fecha a gaveta', () => {
      abrirGaveta();

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      fixture.detectChanges();

      esperarGavetaFechada();
    });

    it('outra tecla não fecha a gaveta', () => {
      abrirGaveta();

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
      fixture.detectChanges();

      expect(componente.menuAberto).toBeTrue();
    });
  });
});
