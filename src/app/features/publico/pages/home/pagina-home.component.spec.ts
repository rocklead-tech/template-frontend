import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { BehaviorSubject } from 'rxjs';

import { AutenticacaoService } from '../../../../core/auth/autenticacao.service';
import { ROTA_INICIAL_PRIVADA } from '../../../../core/auth/rota-inicial';
import { SessaoUsuario } from '../../../../core/models/sessao-usuario.model';
import { SharedModule } from '../../../../shared/shared.module';
import { PaginaHomeComponent } from './pagina-home.component';

const sessao = { usuario: { id: 'id-1', nome: 'Ana' }, perfis: [], admin: false, provedor: 'GOOGLE' } as unknown as SessaoUsuario;

describe('PaginaHomeComponent', () => {
  let sessao$: BehaviorSubject<SessaoUsuario | null>;
  let fixture: ComponentFixture<PaginaHomeComponent>;

  beforeEach(() => {
    sessao$ = new BehaviorSubject<SessaoUsuario | null>(null);
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, SharedModule],
      declarations: [PaginaHomeComponent],
      providers: [{ provide: AutenticacaoService, useValue: { sessao$: sessao$.asObservable() } }],
    });
    fixture = TestBed.createComponent(PaginaHomeComponent);
    fixture.detectChanges();
  });

  const tela = () => fixture.nativeElement as HTMLElement;
  /** Os dois botões de acesso: o do hero e o da faixa de chamada. */
  const acessos = () => [tela().querySelector<HTMLAnchorElement>('.hero a.btn-primary')!, tela().querySelector<HTMLAnchorElement>('.chamada a')!];

  it('mostra os três pilares de "Como funciona"', () => {
    expect(tela().querySelectorAll('.pilares article').length).toBe(3);
  });

  it('sem sessão, o hero e a faixa de chamada levam ao login com "Entrar"', () => {
    acessos().forEach((link) => {
      expect(link.textContent!.trim()).toBe('Entrar');
      expect(link.getAttribute('href')).toBe('/auth/login');
    });
  });

  it('com sessão, o hero e a faixa de chamada levam ao painel', () => {
    sessao$.next(sessao);
    fixture.detectChanges();

    acessos().forEach((link) => {
      expect(link.textContent!.trim()).toBe('Ir para o painel');
      expect(link.getAttribute('href')).toBe(ROTA_INICIAL_PRIVADA);
    });
  });
});
