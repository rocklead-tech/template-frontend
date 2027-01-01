/**
 * EXEMPLO de spec de service (modelo para copiar): cada método confere a requisição que sai (método, URL, query,
 * corpo, contexto) e o que o service devolve depois de desembrulhar o `Retorno<T>` do BFF.
 */
import { HttpTestingController } from '@angular/common/http/testing';

import { environment } from '../../../../../environments/environment';
import { ListaPaginada } from '../../../../core/http/retorno.util';
import { Produto, ProdutoRequest } from '../../../../core/models/produto.model';
import { contexto, envelope, prepararService } from '../../../../testing/http-teste.spec';
import { ProdutoService } from './produto.service';

/** Id como o BFF devolve: texto opaco de 22 caracteres. */
const ID = 'CeDRPWW-qTQ08RG9FgedRA';
const URL_PRODUTOS = `${environment.apiUrl}/produtos`;

function produtoDeExemplo(parcial: Partial<Produto> = {}): Produto {
  return {
    id: ID,
    codigo: 'CAN-001',
    nome: 'Caneca',
    descricao: null,
    preco: 39.9,
    situacao: 'ATIVO',
    criadoEm: '2026-12-31T12:00:00.000Z',
    atualizadoEm: '2026-12-31T12:00:00.000Z',
    ...parcial,
  };
}

const pedido: ProdutoRequest = { codigo: 'CAN-001', nome: 'Caneca', descricao: null, preco: 39.9 };

describe('ProdutoService', () => {
  let servico: ProdutoService;
  let controle: HttpTestingController;

  beforeEach(() => ({ servico, controle } = prepararService(ProdutoService)));
  afterEach(() => controle.verify());

  describe('listar', () => {
    it('faz GET /produtos levando na query só os filtros preenchidos', () => {
      servico.listar({ busca: '', situacao: 'INATIVO', pagina: 2, limite: 10 }).subscribe();

      const req = controle.expectOne((r) => r.url === URL_PRODUTOS);
      expect(req.request.method).toBe('GET');
      expect(req.request.params.keys().sort()).toEqual(['limite', 'pagina', 'situacao']);
      expect(req.request.params.get('situacao')).toBe('INATIVO');
      expect(req.request.params.get('pagina')).toBe('2');
      expect(req.request.params.get('limite')).toBe('10');
      req.flush(envelope([]));
    });

    it('envia a busca quando ela tem texto', () => {
      servico.listar({ busca: 'caneca', pagina: 1, limite: 10 }).subscribe();

      const req = controle.expectOne((r) => r.url === URL_PRODUTOS);
      expect(req.request.params.get('busca')).toBe('caneca');
      expect(req.request.params.has('situacao')).toBeFalse();
      req.flush(envelope([]));
    });

    it('devolve os produtos e a paginação que vieram no envelope', () => {
      const paginacao = { pagina: 2, limite: 10, total: 11, totalPaginas: 2 };
      let resultado: ListaPaginada<Produto> | undefined;

      servico.listar({ pagina: 2, limite: 10 }).subscribe((r) => (resultado = r));
      controle.expectOne((r) => r.url === URL_PRODUTOS).flush(envelope([produtoDeExemplo()], paginacao));

      expect(resultado).toEqual({ dados: [produtoDeExemplo()], paginacao });
    });

    it('devolve paginação null quando o envelope vem sem ela', () => {
      let resultado: ListaPaginada<Produto> | undefined;

      servico.listar({}).subscribe((r) => (resultado = r));
      controle.expectOne(URL_PRODUTOS).flush(envelope([produtoDeExemplo()]));

      expect(resultado?.paginacao).toBeNull();
    });
  });

  describe('obter', () => {
    it('faz GET /produtos/:id e devolve o primeiro item de dados', () => {
      let resultado: Produto | undefined;

      servico.obter(ID).subscribe((p) => (resultado = p));
      const req = controle.expectOne(`${URL_PRODUTOS}/${ID}`);
      req.flush(envelope([produtoDeExemplo()]));

      expect(req.request.method).toBe('GET');
      expect(resultado).toEqual(produtoDeExemplo());
    });

    it('codifica o id na URL (o id é texto opaco e vai como veio, sem virar número)', () => {
      servico.obter('a/b+c').subscribe();

      const req = controle.expectOne(`${URL_PRODUTOS}/a%2Fb%2Bc`);
      expect(req.request.url).toBe(`${URL_PRODUTOS}/a%2Fb%2Bc`);
      req.flush(envelope([produtoDeExemplo()]));
    });

    it('repassa o erro do BFF para a tela tratar', () => {
      let status = 0;

      servico.obter(ID).subscribe({ error: (e) => (status = e.status) });
      controle
        .expectOne(`${URL_PRODUTOS}/${ID}`)
        .flush({ dados: [], mensagem: 'Produto não encontrado.', code: 'PRODUTO_NAO_ENCONTRADO' }, { status: 404, statusText: 'Not Found' });

      expect(status).toBe(404);
    });
  });

  describe('criar', () => {
    it('faz POST /produtos com o ProdutoRequest no corpo e devolve o produto criado', () => {
      let resultado: Produto | undefined;

      servico.criar(pedido).subscribe((p) => (resultado = p));
      const req = controle.expectOne(URL_PRODUTOS);
      req.flush(envelope([produtoDeExemplo()]), { status: 201, statusText: 'Created' });

      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(pedido);
      expect(resultado).toEqual(produtoDeExemplo());
    });
  });

  describe('atualizar', () => {
    it('faz PUT /produtos/:id com o ProdutoRequest no corpo e devolve o produto atualizado', () => {
      let resultado: Produto | undefined;

      servico.atualizar(ID, pedido).subscribe((p) => (resultado = p));
      const req = controle.expectOne(`${URL_PRODUTOS}/${ID}`);
      req.flush(envelope([produtoDeExemplo({ nome: 'Caneca grande' })]));

      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(pedido);
      expect(resultado?.nome).toBe('Caneca grande');
    });
  });

  describe('alterarSituacao', () => {
    it('faz PATCH /produtos/:id/situacao só com a situação no corpo', () => {
      let resultado: Produto | undefined;

      servico.alterarSituacao(ID, 'INATIVO').subscribe((p) => (resultado = p));
      const req = controle.expectOne(`${URL_PRODUTOS}/${ID}/situacao`);
      req.flush(envelope([produtoDeExemplo({ situacao: 'INATIVO' })]));

      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toEqual({ situacao: 'INATIVO' });
      expect(resultado?.situacao).toBe('INATIVO');
    });
  });

  describe('excluir', () => {
    it('faz DELETE /produtos/:id e termina sem valor (o BFF devolve dados vazio)', () => {
      let emitiu = false;
      let valor: unknown = 'nao emitiu';

      servico.excluir(ID).subscribe((v) => {
        emitiu = true;
        valor = v;
      });
      const req = controle.expectOne(`${URL_PRODUTOS}/${ID}`);
      req.flush({ dados: [], paginacao: {}, mensagem: 'Produto excluído.' });

      expect(req.request.method).toBe('DELETE');
      expect(emitiu).toBeTrue();
      expect(valor).toBeUndefined();
    });
  });

  it('toda chamada vai com SEM_AVISO_DE_ERRO: as telas mostram o próprio erro, sem o toast geral por cima', () => {
    servico.listar({}).subscribe();
    servico.obter(ID).subscribe();
    servico.criar(pedido).subscribe();
    servico.atualizar(ID, pedido).subscribe();
    servico.alterarSituacao(ID, 'ATIVO').subscribe();
    servico.excluir(ID).subscribe();

    const requisicoes = controle.match(() => true);
    expect(requisicoes.length).toBe(6);
    requisicoes.forEach((req) => {
      expect(contexto(req.request).semAviso).withContext(`${req.request.method} ${req.request.url}`).toBeTrue();
      // As gravações continuam com a tela "Aguarde, processando...".
      expect(contexto(req.request).semCarregamento).withContext(`${req.request.method} ${req.request.url}`).toBeFalse();
      req.flush(envelope([produtoDeExemplo()]));
    });
  });
});
