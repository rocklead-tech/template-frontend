import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { BehaviorSubject } from 'rxjs';

import { AutenticacaoService } from '../../core/auth/autenticacao.service';
import { ROTA_INICIAL_PRIVADA } from '../../core/auth/rota-inicial';
import { SessaoUsuario } from '../../core/models/sessao-usuario.model';
import { Usuario } from '../../core/models/usuario.model';
import { SharedModule } from '../../shared/shared.module';
import { PublicoLayoutComponent } from './publico-layout.component';

function usuario(parcial: Partial<Usuario> = {}): Usuario {
  return { id: 'id-1', nome: 'Ana', sobrenome: 'Souza', email: 'ana@exemplo.com', foto: null, ...parcial };
}
const sessaoDe = (u: Usuario): SessaoUsuario => ({ usuario: u, perfis: [], admin: false, provedor: 'GOOGLE' });

describe('PublicoLayoutComponent', () => {
  let sessao$: BehaviorSubject<SessaoUsuario | null>;
  let auth: { sessao$: BehaviorSubject<SessaoUsuario | null>; sair: jasmine.Spy };
  let fixture: ComponentFixture<PublicoLayoutComponent>;

  beforeEach(() => {
    sessao$ = new BehaviorSubject<SessaoUsuario | null>(null);
    auth = { sessao$, sair: jasmine.createSpy('sair') };
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, SharedModule],
      declarations: [PublicoLayoutComponent],
      providers: [{ provide: AutenticacaoService, useValue: auth }],
    });
    fixture = TestBed.createComponent(PublicoLayoutComponent);
    fixture.detectChanges();
  });

  const tela = () => fixture.nativeElement as HTMLElement;
  /** Botão "Entrar" do topo (só sem sessão). */
  const entrarDoTopo = () => tela().querySelector<HTMLAnchorElement>('.topo__acoes > a.btn');
  const avatar = () => tela().querySelector<HTMLButtonElement>('.topo__acoes button.avatar');
  const menuDoUsuario = () => tela().querySelector<HTMLElement>('.topo__acoes .menu-usuario')!;
  const atalhosDeBaixo = () => Array.from(tela().querySelectorAll<HTMLAnchorElement>('.barra-baixo a.barra-baixo__item'));

  function entrarCom(u: Usuario): void {
    sessao$.next(sessaoDe(u));
    fixture.detectChanges();
  }

  describe('sem sessão', () => {
    it('o topo mostra "Entrar", que leva ao login, e não mostra o avatar', () => {
      expect(entrarDoTopo()!.textContent!.trim()).toBe('Entrar');
      expect(entrarDoTopo()!.getAttribute('href')).toBe('/auth/login');
      expect(avatar()).toBeNull();
    });

    it('o último atalho da barra de baixo é "Entrar"', () => {
      const ultimo = atalhosDeBaixo().slice(-1)[0];
      expect(ultimo.textContent!.trim()).toBe('Entrar');
      expect(ultimo.getAttribute('href')).toBe('/auth/login');
    });
  });

  describe('com sessão', () => {
    beforeEach(() => entrarCom(usuario()));

    it('o topo troca o "Entrar" pelo avatar da conta', () => {
      expect(entrarDoTopo()).toBeNull();
      expect(avatar()!.getAttribute('aria-label')).toBe('Minha conta: Ana');
      expect(avatar()!.getAttribute('data-bs-toggle')).toBe('dropdown');
    });

    it('sem foto, o avatar mostra as iniciais', () => {
      expect(avatar()!.querySelector('img')).toBeNull();
      expect(avatar()!.textContent!.trim()).toBe('AS');
    });

    it('com foto, o avatar mostra a imagem', () => {
      entrarCom(usuario({ foto: 'https://fotos.exemplo.com/ana.jpg' }));

      const img = avatar()!.querySelector('img')!;
      expect(img.getAttribute('src')).toBe('https://fotos.exemplo.com/ana.jpg');
      expect(avatar()!.textContent!.trim()).toBe('');
    });

    it('o menu do avatar mostra o nome completo e o e-mail', () => {
      expect(menuDoUsuario().textContent).toContain('Ana Souza');
      expect(menuDoUsuario().textContent).toContain('ana@exemplo.com');
    });

    it('sem e-mail, a linha do e-mail não aparece', () => {
      entrarCom(usuario({ email: null }));

      const textos = Array.from(menuDoUsuario().querySelectorAll('.dropdown-item-text'));
      expect(textos.map((t) => t.textContent!.trim())).toEqual(['Ana Souza']);
    });

    it('"Painel" leva à rota inicial da área logada', () => {
      const painel = menuDoUsuario().querySelector<HTMLAnchorElement>('a.dropdown-item')!;
      expect(painel.textContent!.trim()).toBe('Painel');
      expect(painel.getAttribute('href')).toBe(ROTA_INICIAL_PRIVADA);
    });

    it('"Sair" encerra a sessão e volta ao site', () => {
      const navegar = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
      const sair = menuDoUsuario().querySelector<HTMLButtonElement>('button.dropdown-item')!;
      expect(sair.textContent!.trim()).toBe('Sair');

      sair.click();

      expect(auth.sair).toHaveBeenCalledTimes(1);
      expect(navegar).toHaveBeenCalledOnceWith(['/']);
    });

    it('o último atalho da barra de baixo é "Painel"', () => {
      const ultimo = atalhosDeBaixo().slice(-1)[0];
      expect(ultimo.textContent!.trim()).toBe('Painel');
      expect(ultimo.getAttribute('href')).toBe(ROTA_INICIAL_PRIVADA);
    });

    it('ao sair da sessão, o topo volta a mostrar "Entrar"', () => {
      sessao$.next(null);
      fixture.detectChanges();

      expect(avatar()).toBeNull();
      expect(entrarDoTopo()).not.toBeNull();
    });
  });

  it('o menu do site tem Início, Como funciona e Termos de uso', () => {
    const links = Array.from(tela().querySelectorAll<HTMLAnchorElement>('nav.links a'));
    expect(links.map((a) => a.textContent!.trim())).toEqual(['Início', 'Como funciona', 'Termos de uso']);
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['/', '/#como-funciona', '/termos-uso']);
  });

  it('o rodapé mostra o ano atual', () => {
    const ano = String(new Date().getFullYear());
    expect(tela().querySelector('.rodape__copy')!.textContent).toContain(ano);
  });
});
