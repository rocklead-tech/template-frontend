import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';

import { SharedModule } from '../../shared.module';

@Component({
  template: `
    <app-cabecalho-pagina [titulo]="titulo" [descricao]="descricao" [pai]="pai" paiLink="/app" [voltarLink]="voltarLink"
                          [icone]="icone" [trilha]="trilha">
      <span selo class="pilula ok">Ativo</span>
      <span info class="cab-pagina__chip">5 produtos</span>
      <a class="btn btn-primary" routerLink="novo">Novo</a>
    </app-cabecalho-pagina>
  `,
})
class TelaComCabecalhoComponent {
  titulo = 'Produtos';
  descricao = 'O que você cadastrou.';
  pai = '';
  voltarLink = '';
  icone = '';
  trilha = '';
}

/** Sem nada projetado no slot [info]. */
@Component({ template: `<app-cabecalho-pagina titulo="Produtos"></app-cabecalho-pagina>` })
class TelaSemInfoComponent {}

describe('CabecalhoPaginaComponent', () => {
  let fixture: ComponentFixture<TelaComCabecalhoComponent>;
  let tela: TelaComCabecalhoComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [RouterTestingModule, SharedModule], declarations: [TelaComCabecalhoComponent, TelaSemInfoComponent] });
    fixture = TestBed.createComponent(TelaComCabecalhoComponent);
    tela = fixture.componentInstance;
    fixture.detectChanges();
  });

  const el = () => fixture.nativeElement as HTMLElement;
  function mudar(alteracao: Partial<TelaComCabecalhoComponent>): void {
    Object.assign(tela, alteracao);
    fixture.detectChanges();
  }

  it('mostra o título com o selo ao lado, a descrição e as ações à direita', () => {
    expect(el().querySelector('h1')!.textContent).toContain('Produtos');
    expect(el().querySelector('h1 [selo]')!.textContent).toBe('Ativo');
    expect(el().querySelector('.cab-pagina__texto p')!.textContent).toBe('O que você cadastrou.');
    expect(el().querySelector('.cab-pagina__acoes a')!.textContent).toBe('Novo');
  });

  it('sem descrição, o parágrafo não aparece', () => {
    mudar({ descricao: '' });
    expect(el().querySelector('.cab-pagina__texto p')).toBeNull();
  });

  it('com "pai", mostra a migalha com o link da tela de cima e o título atual', () => {
    expect(el().querySelector('.cab-pagina__migalha')).toBeNull();

    mudar({ pai: 'Início' });

    const link = el().querySelector<HTMLAnchorElement>('.cab-pagina__migalha a')!;
    expect(link.textContent).toBe('Início');
    expect(link.getAttribute('href')).toBe('/app');
    expect(el().querySelector('.cab-pagina__migalha [aria-current="page"]')!.textContent).toBe('Produtos');
  });

  it('com "voltarLink", mostra o "Voltar à lista" apontando para ele', () => {
    expect(el().querySelector('.cab-pagina__voltar')).toBeNull();

    mudar({ voltarLink: '/app/produtos' });

    const voltar = el().querySelector<HTMLAnchorElement>('.cab-pagina__voltar')!;
    expect(voltar.textContent!.trim()).toBe('Voltar à lista');
    expect(voltar.getAttribute('href')).toBe('/app/produtos');
  });

  describe('ícone', () => {
    it("sem \"icone\", nem a marca d'água nem o quadrado do ícone aparecem", () => {
      expect(el().querySelector('.cab-pagina__marca')).toBeNull();
      expect(el().querySelector('.cab-pagina__icone')).toBeNull();
    });

    it("com \"icone\", mostra a marca d'água e o quadrado com o ícone, escondidos do leitor de tela", () => {
      mudar({ icone: 'bi-box-seam' });

      const marca = el().querySelector('.cab-pagina__marca')!;
      const quadrado = el().querySelector('.cab-pagina__icone')!;
      expect(marca.classList).toContain('bi-box-seam');
      expect(marca.getAttribute('aria-hidden')).toBe('true');
      expect(quadrado.querySelector('i')!.classList).toContain('bi-box-seam');
      expect(quadrado.getAttribute('aria-hidden')).toBe('true');
    });
  });

  describe('trilha', () => {
    const migalha = () => el().querySelector<HTMLElement>('.cab-pagina__migalha')!;
    const setas = () => migalha().querySelectorAll('.bi-chevron-right').length;

    it('com "trilha" e sem "pai", a migalha é grupo > título', () => {
      mudar({ trilha: 'Cadastros' });

      const spans = Array.from(migalha().querySelectorAll('span')).map((s) => s.textContent);
      expect(spans).toEqual(['Cadastros', 'Produtos']);
      expect(migalha().querySelector('a')).toBeNull();
      expect(setas()).toBe(1);
      expect(migalha().getAttribute('aria-label')).toBe('Onde você está');
    });

    it('com "trilha" e "pai", a migalha é grupo > tela de cima (link) > título', () => {
      mudar({ trilha: 'Cadastros', pai: 'Produtos', titulo: 'Novo produto' });

      expect(migalha().querySelector('span')!.textContent).toBe('Cadastros');
      expect(migalha().querySelector('a')!.textContent).toBe('Produtos');
      expect(migalha().querySelector('a')!.getAttribute('href')).toBe('/app');
      expect(migalha().querySelector('[aria-current="page"]')!.textContent).toBe('Novo produto');
      expect(setas()).toBe(2);
    });
  });

  describe('slot [info]', () => {
    it('o que vem com o atributo "info" aparece abaixo da descrição, fora das ações', () => {
      const info = el().querySelector('.cab-pagina__texto .cab-pagina__info')!;
      expect(info.querySelector('[info]')!.textContent).toBe('5 produtos');
      expect(el().querySelector('.cab-pagina__acoes [info]')).toBeNull();
    });

    it('sem nada no slot, a área de info fica vazia (o CSS a esconde com :empty)', () => {
      const semInfo = TestBed.createComponent(TelaSemInfoComponent);
      semInfo.detectChanges();

      const info = (semInfo.nativeElement as HTMLElement).querySelector('.cab-pagina__info')!;
      expect(info.childNodes.length).toBe(0);
    });
  });
});
