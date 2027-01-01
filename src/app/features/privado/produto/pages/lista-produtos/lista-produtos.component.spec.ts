/**
 * EXEMPLO de spec de tela de lista (modelo para copiar). A tela roda com o roteador de verdade (RouterTestingHarness):
 * os filtros moram na URL, então os testes abrem um endereço e conferem o endereço para onde a tela navega. Só o
 * service (HTTP) e o toast são dublês.
 */
import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { NEVER, Observable, Subject, defer, of, throwError } from 'rxjs';

import { ListaPaginada } from '../../../../../core/http/retorno.util';
import { Produto } from '../../../../../core/models/produto.model';
import { Paginacao } from '../../../../../core/models/retorno.model';
import { MensagemService } from '../../../../../core/services/mensagem.service';
import { SharedModule } from '../../../../../shared/shared.module';
import { ProdutoService } from '../../services/produto.service';
import { ListaProdutosComponent } from './lista-produtos.component';

const caneca: Produto = {
  id: 'CeDRPWW-qTQ08RG9FgedRA',
  codigo: 'CAN-001',
  nome: 'Caneca',
  descricao: null,
  preco: 39.9,
  situacao: 'ATIVO',
  criadoEm: '2026-12-31T12:00:00.000Z',
  atualizadoEm: '2026-12-31T12:00:00.000Z',
};
const garrafa: Produto = { ...caneca, id: 'Xb9kQ2mZ-pL4aT7nR1sVwQ', codigo: 'GAR-002', nome: 'Garrafa', situacao: 'INATIVO' };

/** Resposta do service com a paginação completa (por padrão, uma página só). */
function umaPagina(produtos: Produto[], paginacao: Partial<Paginacao> = {}): ListaPaginada<Produto> {
  return { dados: produtos, paginacao: { pagina: 1, limite: 10, total: produtos.length, totalPaginas: 1, ...paginacao } };
}

/** Erro do BFF no formato `{ dados: [], mensagem, code }`. */
function erroDoBff(status: number, mensagem?: string, code?: string): Observable<never> {
  return throwError(() => new HttpErrorResponse({ status, error: { dados: [], mensagem, code } }));
}

describe('ListaProdutosComponent', () => {
  let produtos: jasmine.SpyObj<ProdutoService>;
  let mensagens: jasmine.SpyObj<MensagemService>;
  let harness: RouterTestingHarness;
  let componente: ListaProdutosComponent;

  beforeEach(() => {
    produtos = jasmine.createSpyObj<ProdutoService>('ProdutoService', ['listar', 'alterarSituacao', 'excluir']);
    produtos.listar.and.returnValue(of(umaPagina([caneca, garrafa])));
    mensagens = jasmine.createSpyObj<MensagemService>('MensagemService', ['exibir']);
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [ListaProdutosComponent],
      providers: [
        provideRouter([{ path: 'app/produtos', component: ListaProdutosComponent }]),
        { provide: ProdutoService, useValue: produtos },
        { provide: MensagemService, useValue: mensagens },
      ],
    });
  });

  // ---------------------------------------------------------------- apoio

  async function abrir(url = '/app/produtos'): Promise<void> {
    harness = await RouterTestingHarness.create();
    componente = await harness.navigateByUrl(url, ListaProdutosComponent);
    harness.detectChanges();
  }

  const tela = () => harness.routeNativeElement as HTMLElement;
  const textoDaTela = () => (tela().textContent ?? '').replace(/\s+/g, ' ');
  const urlAtual = () => TestBed.inject(Router).url;

  /** Botão pelo `aria-label` ou pelo texto. */
  function botao(rotulo: string): HTMLButtonElement | undefined {
    return Array.from(tela().querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => b.getAttribute('aria-label') === rotulo || (b.textContent ?? '').trim() === rotulo,
    );
  }

  /** Dispara o evento, espera a navegação (se houver) e atualiza a tela. */
  async function depoisDe(acao: () => void): Promise<void> {
    acao();
    harness.detectChanges();
    await harness.fixture.whenStable();
    harness.detectChanges();
  }

  const clicar = (rotulo: string) => depoisDe(() => botao(rotulo)!.click());

  // ---------------------------------------------------------------- filtros na URL

  describe('filtros lidos da URL', () => {
    it('sem filtros, pede a primeira página com o limite de 10', async () => {
      await abrir();

      expect(produtos.listar).toHaveBeenCalledOnceWith({ busca: undefined, situacao: undefined, pagina: 1, limite: 10 });
    });

    it('passa busca, situação e página da URL ao service e preenche a barra de filtros', async () => {
      await abrir('/app/produtos?busca=caneca&situacao=INATIVO&pagina=3');

      expect(produtos.listar).toHaveBeenCalledOnceWith({ busca: 'caneca', situacao: 'INATIVO', pagina: 3, limite: 10 });
      expect(componente.filtros.getRawValue()).toEqual({ busca: 'caneca', situacao: 'INATIVO' });
    });

    it('apara a busca e corta em 120 caracteres (o limite do BFF)', async () => {
      await abrir(`/app/produtos?busca=${encodeURIComponent('  ' + 'x'.repeat(130) + '  ')}`);

      expect(produtos.listar.calls.mostRecent().args[0].busca).toBe('x'.repeat(120));
    });

    const urlsInvalidas: [string, string][] = [
      ['situação fora do contrato', '/app/produtos?situacao=EXCLUIDO'],
      ['página que não é número', '/app/produtos?pagina=abc'],
      ['página quebrada', '/app/produtos?pagina=2.5'],
      ['página zero', '/app/produtos?pagina=0'],
      ['página negativa', '/app/produtos?pagina=-3'],
      ['busca só com espaços', '/app/produtos?busca=%20%20%20'],
    ];
    urlsInvalidas.forEach(([caso, url]) => {
      it(`ignora valor inválido digitado na URL: ${caso}`, async () => {
        await abrir(url);

        expect(produtos.listar).toHaveBeenCalledOnceWith({ busca: undefined, situacao: undefined, pagina: 1, limite: 10 });
        expect(componente.filtros.getRawValue()).toEqual({ busca: '', situacao: '' });
      });
    });

    it('busca de novo sempre que a URL muda (voltar do navegador, link colado)', async () => {
      await abrir();

      await harness.navigateByUrl('/app/produtos?situacao=ATIVO');

      expect(produtos.listar).toHaveBeenCalledTimes(2);
      expect(produtos.listar.calls.mostRecent().args[0].situacao).toBe('ATIVO');
    });
  });

  // ---------------------------------------------------------------- navegação

  describe('navegação', () => {
    it('buscar leva a busca aparada e a situação para a URL e volta à primeira página', async () => {
      await abrir('/app/produtos?pagina=4');
      componente.filtros.setValue({ busca: '  caneca  ', situacao: 'ATIVO' });

      await clicar('Buscar');

      expect(urlAtual()).toBe('/app/produtos?busca=caneca&situacao=ATIVO');
      expect(produtos.listar.calls.mostRecent().args[0]).toEqual({ busca: 'caneca', situacao: 'ATIVO', pagina: 1, limite: 10 });
    });

    it('trocar a situação no seletor já busca', async () => {
      await abrir();
      const seletor = tela().querySelector<HTMLSelectElement>('#situacao')!;

      await depoisDe(() => {
        seletor.value = 'INATIVO';
        seletor.dispatchEvent(new Event('change'));
      });

      expect(urlAtual()).toBe('/app/produtos?situacao=INATIVO');
    });

    it('não navega com a busca acima de 120 caracteres', async () => {
      await abrir();
      componente.filtros.controls.busca.setValue('x'.repeat(121));

      await depoisDe(() => componente.buscar());

      expect(urlAtual()).toBe('/app/produtos');
      expect(produtos.listar).toHaveBeenCalledTimes(1);
    });

    it('"Limpar filtros" tira busca, situação e página da URL', async () => {
      produtos.listar.and.returnValue(of(umaPagina([])));
      await abrir('/app/produtos?busca=xyz&situacao=ATIVO');

      await clicar('Limpar filtros');

      expect(urlAtual()).toBe('/app/produtos');
    });

    it('paginar mantém os filtros da URL e leva o número da página', async () => {
      produtos.listar.and.returnValue(of(umaPagina([caneca], { total: 25, totalPaginas: 3 })));
      await abrir('/app/produtos?busca=can');

      await clicar('Próxima página');

      expect(urlAtual()).toBe('/app/produtos?busca=can&pagina=2');
    });

    it('voltar para a página 1 tira a página da URL', async () => {
      produtos.listar.and.returnValue(of(umaPagina([caneca], { pagina: 2, total: 25, totalPaginas: 3 })));
      await abrir('/app/produtos?pagina=2');

      await clicar('Página anterior');

      expect(urlAtual()).toBe('/app/produtos');
    });

    it('na primeira página o botão "Página anterior" fica desabilitado e a atual é marcada', async () => {
      produtos.listar.and.returnValue(of(umaPagina([caneca], { total: 25, totalPaginas: 3 })));
      await abrir();

      expect(botao('Página anterior')!.disabled).toBeTrue();
      expect(botao('Página 1')!.getAttribute('aria-current')).toBe('page');
      expect(botao('Página 2')!.getAttribute('aria-current')).toBeNull();
    });

    it('com uma página só, a paginação não aparece', async () => {
      await abrir();

      expect(tela().querySelector('nav.paginas')).toBeNull();
    });
  });

  describe('página além da última (URL digitada ou itens apagados por outra pessoa)', () => {
    it('vai para a última página, com os mesmos filtros, sem mostrar o estado vazio', async () => {
      produtos.listar.and.returnValues(
        of(umaPagina([], { pagina: 9, total: 21, totalPaginas: 3 })),
        of(umaPagina([caneca], { pagina: 3, total: 21, totalPaginas: 3 })),
      );

      await abrir('/app/produtos?busca=can&situacao=ATIVO&pagina=9');
      await harness.fixture.whenStable();
      harness.detectChanges();

      expect(urlAtual()).toBe('/app/produtos?busca=can&situacao=ATIVO&pagina=3');
      expect(produtos.listar.calls.mostRecent().args[0]).toEqual({ busca: 'can', situacao: 'ATIVO', pagina: 3, limite: 10 });
      expect(textoDaTela()).not.toContain('Nenhum produto');
      expect(tela().querySelectorAll('tbody tr').length).toBe(1);
    });

    it('enquanto navega para a última página, a tela continua em "carregando"', async () => {
      produtos.listar.and.returnValues(of(umaPagina([], { pagina: 9, total: 21, totalPaginas: 3 })), NEVER);

      await abrir('/app/produtos?pagina=9');

      expect(componente.estado).toBe('carregando');
      expect(textoDaTela()).not.toContain('Nenhum produto');
    });

    it('com uma página só, a última é a primeira: a página sai da URL', async () => {
      produtos.listar.and.returnValues(
        of(umaPagina([], { pagina: 4, total: 2, totalPaginas: 1 })),
        of(umaPagina([caneca, garrafa], { pagina: 1, total: 2, totalPaginas: 1 })),
      );

      await abrir('/app/produtos?pagina=4');
      await harness.fixture.whenStable();

      expect(urlAtual()).toBe('/app/produtos');
    });

    it('sem nenhum produto (total 0), continua mostrando "Nenhum produto cadastrado" e não navega', async () => {
      produtos.listar.and.returnValue(of(umaPagina([], { pagina: 5, total: 0, totalPaginas: 0 })));

      await abrir('/app/produtos?pagina=5');
      await harness.fixture.whenStable();
      harness.detectChanges();

      expect(urlAtual()).toBe('/app/produtos?pagina=5');
      expect(produtos.listar).toHaveBeenCalledTimes(1);
      expect(textoDaTela()).toContain('Nenhum produto cadastrado');
    });

    it('página vazia dentro do intervalo (não além da última) mostra o estado vazio sem navegar', async () => {
      produtos.listar.and.returnValue(of(umaPagina([], { pagina: 2, total: 21, totalPaginas: 3 })));

      await abrir('/app/produtos?pagina=2');
      await harness.fixture.whenStable();

      expect(urlAtual()).toBe('/app/produtos?pagina=2');
      expect(produtos.listar).toHaveBeenCalledTimes(1);
    });
  });

  describe('números de página (janela de 5)', () => {
    const casos: [number, number, number[]][] = [
      [1, 3, [1, 2, 3]],
      [1, 10, [1, 2, 3, 4, 5]],
      [5, 10, [3, 4, 5, 6, 7]],
      [10, 10, [6, 7, 8, 9, 10]],
    ];
    casos.forEach(([pagina, totalPaginas, esperado]) => {
      it(`página ${pagina} de ${totalPaginas} mostra ${esperado.join(', ')}`, async () => {
        produtos.listar.and.returnValue(of(umaPagina([caneca], { pagina, totalPaginas, total: totalPaginas * 10 })));
        await abrir();

        expect(componente.paginas).toEqual(esperado);
      });
    });

    it('sem paginação não há números', async () => {
      produtos.listar.and.returnValue(of({ dados: [caneca], paginacao: null }));
      await abrir();

      expect(componente.paginas).toEqual([]);
      expect(componente.total).toBe(0);
    });
  });

  // ---------------------------------------------------------------- estados

  describe('estados da tela', () => {
    it('carregando: mostra o indicador enquanto o BFF não responde', async () => {
      produtos.listar.and.returnValue(NEVER);
      await abrir();

      expect(componente.estado).toBe('carregando');
      expect(tela().querySelector('.spinner-border')).not.toBeNull();
    });

    it('pronto: mostra o total e uma linha por produto, com a pílula da situação', async () => {
      produtos.listar.and.returnValue(of(umaPagina([caneca, garrafa], { total: 12, totalPaginas: 2 })));
      await abrir();

      expect(tela().querySelector('[selo]')!.textContent!.trim()).toBe('12');
      const linhas = tela().querySelectorAll('tbody tr');
      expect(linhas.length).toBe(2);
      expect(linhas[0].textContent).toContain('CAN-001');
      expect(linhas[0].querySelector('.pilula')!.textContent!.trim()).toBe('Ativo');
      expect(linhas[1].querySelector('.pilula')!.textContent!.trim()).toBe('Inativo');
    });

    it('produto ativo tem "Inativar"; inativo tem "Ativar"', async () => {
      await abrir();

      expect(botao('Inativar Caneca')).toBeDefined();
      expect(botao('Ativar Caneca')).toBeUndefined();
      expect(botao('Ativar Garrafa')).toBeDefined();
      expect(botao('Inativar Garrafa')).toBeUndefined();
    });

    it('vazio sem filtro: convida a cadastrar o primeiro produto', async () => {
      produtos.listar.and.returnValue(of(umaPagina([])));
      await abrir();

      expect(textoDaTela()).toContain('Nenhum produto cadastrado');
      expect(textoDaTela()).not.toContain('Nenhum produto com esse filtro');
      expect(tela().querySelector('table')).toBeNull();
    });

    it('vazio com filtro: explica o filtro e oferece "Limpar filtros"', async () => {
      produtos.listar.and.returnValue(of(umaPagina([])));
      await abrir('/app/produtos?busca=xyz');

      expect(textoDaTela()).toContain('Nenhum produto com esse filtro');
      expect(textoDaTela()).not.toContain('Nenhum produto cadastrado');
      expect(botao('Limpar filtros')).toBeDefined();
    });

    it('erro: mostra a mensagem do BFF e "Tentar de novo" busca outra vez', async () => {
      produtos.listar.and.returnValue(erroDoBff(500, 'Falha inesperada.'));
      await abrir();

      expect(componente.estado).toBe('erro');
      expect(textoDaTela()).toContain('Não deu para carregar a lista');
      expect(textoDaTela()).toContain('Falha inesperada.');

      produtos.listar.and.returnValue(of(umaPagina([caneca])));
      await clicar('Tentar de novo');

      expect(produtos.listar).toHaveBeenCalledTimes(2);
      expect(componente.estado).toBe('pronto');
      expect(tela().querySelectorAll('tbody tr').length).toBe(1);
    });

    it('erro sem mensagem do BFF (ex.: rede) mostra o texto padrão', async () => {
      produtos.listar.and.returnValue(erroDoBff(0));
      await abrir();

      expect(textoDaTela()).toContain('Não foi possível carregar os produtos.');
    });

    it('503: mostra "serviço indisponível" e também deixa tentar de novo', async () => {
      produtos.listar.and.returnValue(
        erroDoBff(503, 'O serviço de produtos não respondeu.', 'SERVICO_TEMPLATE_INDISPONIVEL'),
      );
      await abrir();

      expect(componente.estado).toBe('fora');
      expect(textoDaTela()).toContain('O serviço de produtos está indisponível');
      expect(textoDaTela()).toContain('O serviço de produtos não respondeu.');
      expect(botao('Tentar de novo')).toBeDefined();
    });

    it('um erro depois de uma lista carregada limpa a lista e a paginação', async () => {
      await abrir();
      produtos.listar.and.returnValue(erroDoBff(500));

      await depoisDe(() => componente.tentarDeNovo());

      expect(componente.produtos).toEqual([]);
      expect(componente.paginacao).toBeNull();
    });
  });

  // ---------------------------------------------------------------- ações

  describe('ativar', () => {
    it('ativa direto (sem confirmação), avisa e recarrega a lista', async () => {
      produtos.alterarSituacao.and.returnValue(of({ ...garrafa, situacao: 'ATIVO' }));
      await abrir();

      await clicar('Ativar Garrafa');

      expect(produtos.alterarSituacao).toHaveBeenCalledOnceWith(garrafa.id, 'ATIVO');
      expect(mensagens.exibir).toHaveBeenCalledOnceWith('Produto ativado.', 'success');
      expect(produtos.listar).toHaveBeenCalledTimes(2);
    });

    it('não envia a ação duas vezes enquanto a primeira está em andamento', async () => {
      // O pedido HTTP só sai quando alguém se inscreve: conta as inscrições, não as chamadas ao service.
      let pedidosEnviados = 0;
      const resposta$ = new Subject<Produto>();
      produtos.alterarSituacao.and.returnValue(
        defer(() => {
          pedidosEnviados++;
          return resposta$;
        }),
      );
      await abrir();

      componente.ativar(garrafa);
      componente.ativar(garrafa);
      harness.detectChanges();

      expect(pedidosEnviados).toBe(1);
      expect(botao('Ativar Garrafa')!.disabled).toBeTrue();
    });
  });

  describe('inativar (com confirmação)', () => {
    it('abre a confirmação com o nome do produto e só inativa ao confirmar', async () => {
      produtos.alterarSituacao.and.returnValue(of({ ...caneca, situacao: 'INATIVO' }));
      await abrir();

      await clicar('Inativar Caneca');

      expect(produtos.alterarSituacao).not.toHaveBeenCalled();
      expect(textoDaTela()).toContain('«Caneca» deixa de estar ativo.');

      await clicar('Inativar produto');

      expect(produtos.alterarSituacao).toHaveBeenCalledOnceWith(caneca.id, 'INATIVO');
      expect(mensagens.exibir).toHaveBeenCalledOnceWith('Produto inativado.', 'success');
      expect(tela().querySelector('app-confirmacao-modal')).toBeNull();
      expect(produtos.listar).toHaveBeenCalledTimes(2);
    });

    it('"Cancelar" fecha a confirmação sem chamar o BFF', async () => {
      await abrir();
      await clicar('Inativar Caneca');

      await clicar('Cancelar');

      expect(tela().querySelector('app-confirmacao-modal')).toBeNull();
      expect(produtos.alterarSituacao).not.toHaveBeenCalled();
    });
  });

  describe('excluir (com confirmação)', () => {
    it('confirma, exclui, avisa e recarrega a lista na mesma página', async () => {
      produtos.excluir.and.returnValue(of(undefined));
      await abrir();

      await clicar('Excluir Caneca');
      expect(textoDaTela()).toContain('«Caneca» será excluído e sai das listas.');
      await clicar('Excluir produto');

      expect(produtos.excluir).toHaveBeenCalledOnceWith(caneca.id);
      expect(mensagens.exibir).toHaveBeenCalledOnceWith('Produto excluído.', 'success');
      expect(produtos.listar).toHaveBeenCalledTimes(2);
      expect(urlAtual()).toBe('/app/produtos');
    });

    it('excluir o único item de uma página depois da primeira volta uma página (mantendo os filtros)', async () => {
      produtos.listar.and.returnValue(of(umaPagina([caneca], { pagina: 3, total: 21, totalPaginas: 3 })));
      produtos.excluir.and.returnValue(of(undefined));
      await abrir('/app/produtos?busca=can&pagina=3');

      await clicar('Excluir Caneca');
      await clicar('Excluir produto');

      expect(urlAtual()).toBe('/app/produtos?busca=can&pagina=2');
    });

    it('excluir o único item da primeira página só recarrega (não há página anterior)', async () => {
      produtos.listar.and.returnValue(of(umaPagina([caneca])));
      produtos.excluir.and.returnValue(of(undefined));
      await abrir();

      await clicar('Excluir Caneca');
      await clicar('Excluir produto');

      expect(urlAtual()).toBe('/app/produtos');
      expect(produtos.listar).toHaveBeenCalledTimes(2);
    });
  });

  describe('erro nas ações', () => {
    it('mostra a mensagem do BFF no toast, fecha a confirmação e não recarrega', async () => {
      produtos.excluir.and.returnValue(erroDoBff(500, 'Não foi possível excluir agora.'));
      await abrir();

      await clicar('Excluir Caneca');
      await clicar('Excluir produto');

      expect(mensagens.exibir).toHaveBeenCalledOnceWith('Não foi possível excluir agora.', 'danger');
      expect(tela().querySelector('app-confirmacao-modal')).toBeNull();
      expect(componente.processando).toBeFalse();
      expect(produtos.listar).toHaveBeenCalledTimes(1);
    });

    it('404 (alguém já excluiu o produto) avisa e recarrega a lista', async () => {
      produtos.alterarSituacao.and.returnValue(erroDoBff(404, 'Produto não encontrado.', 'PRODUTO_NAO_ENCONTRADO'));
      await abrir();

      await clicar('Ativar Garrafa');

      expect(mensagens.exibir).toHaveBeenCalledOnceWith('Produto não encontrado.', 'danger');
      expect(produtos.listar).toHaveBeenCalledTimes(2);
    });
  });

  it('confirmar sem confirmação aberta não faz nada', async () => {
    await abrir();

    componente.executarConfirmacao();

    expect(produtos.alterarSituacao).not.toHaveBeenCalled();
    expect(produtos.excluir).not.toHaveBeenCalled();
  });
});
