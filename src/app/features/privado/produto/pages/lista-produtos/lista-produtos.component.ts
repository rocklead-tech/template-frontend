import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { BehaviorSubject, Observable, Subject, combineLatest, of } from 'rxjs';
import { catchError, map, switchMap, takeUntil, tap } from 'rxjs/operators';

import { ListaPaginada, mensagemDoErro } from '../../../../../core/http/retorno.util';
import {
  FiltroProdutos,
  Produto,
  ROTULO_SITUACAO_PRODUTO,
  SITUACOES_PRODUTO,
  SituacaoProduto,
} from '../../../../../core/models/produto.model';
import { Paginacao } from '../../../../../core/models/retorno.model';
import { MensagemService } from '../../../../../core/services/mensagem.service';
import { ProdutoService } from '../../services/produto.service';

const LIMITE = 10;
/** Quantos números de página aparecem de uma vez. */
const JANELA_DE_PAGINAS = 5;

interface Confirmacao {
  acao: 'excluir' | 'inativar';
  produto: Produto;
}

type Resposta = { lista: ListaPaginada<Produto> } | { erro: HttpErrorResponse };

/** EXEMPLO de lista de gestão: busca e filtro na URL, tabela (cartões no celular), paginação e ações. */
@Component({
  selector: 'app-lista-produtos',
  templateUrl: './lista-produtos.component.html',
  styleUrls: ['./lista-produtos.component.scss'],
})
export class ListaProdutosComponent implements OnInit, OnDestroy {
  readonly situacoes = SITUACOES_PRODUTO;
  readonly rotulos = ROTULO_SITUACAO_PRODUTO;
  readonly filtros = new FormGroup({
    busca: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(120)] }),
    situacao: new FormControl<SituacaoProduto | ''>('', { nonNullable: true }),
  });

  estado: 'carregando' | 'pronto' | 'erro' | 'fora' = 'carregando';
  mensagemErro = '';
  produtos: Produto[] = [];
  paginacao: Paginacao | null = null;
  comFiltro = false;
  confirmacao: Confirmacao | null = null;
  processando = false;

  private readonly recarregar$ = new BehaviorSubject<void>(undefined);
  private readonly destruir$ = new Subject<void>();

  constructor(
    private readonly produtoService: ProdutoService,
    private readonly mensagens: MensagemService,
    private readonly rota: ActivatedRoute,
    private readonly router: Router,
  ) {}

  ngOnInit(): void {
    combineLatest([this.rota.queryParamMap, this.recarregar$])
      .pipe(
        map(([parametros]) => filtroDaUrl(parametros)),
        tap((filtro) => {
          this.filtros.setValue({ busca: filtro.busca ?? '', situacao: filtro.situacao ?? '' });
          this.comFiltro = !!(filtro.busca || filtro.situacao);
          this.estado = 'carregando';
        }),
        switchMap((filtro) => this.buscarNoBff(filtro)),
        takeUntil(this.destruir$),
      )
      .subscribe((resposta) => this.receber(resposta));
  }

  ngOnDestroy(): void {
    this.destruir$.next();
    this.destruir$.complete();
  }

  get total(): number {
    return this.paginacao?.total ?? 0;
  }

  get paginas(): number[] {
    if (!this.paginacao) return [];
    const { pagina, totalPaginas } = this.paginacao;
    const inicio = Math.max(1, Math.min(pagina - Math.floor(JANELA_DE_PAGINAS / 2), totalPaginas - JANELA_DE_PAGINAS + 1));
    const quantidade = Math.min(JANELA_DE_PAGINAS, totalPaginas);
    return Array.from({ length: quantidade }, (_, i) => inicio + i);
  }

  buscar(): void {
    if (this.filtros.invalid) return;
    const { busca, situacao } = this.filtros.getRawValue();
    this.navegar(busca.trim(), situacao, 1);
  }

  limparFiltros(): void {
    this.navegar('', '', 1);
  }

  irPara(pagina: number): void {
    const { busca, situacao } = this.filtros.getRawValue();
    this.navegar(busca.trim(), situacao, pagina);
  }

  tentarDeNovo(): void {
    this.recarregar$.next();
  }

  ativar(produto: Produto): void {
    this.executar(this.produtoService.alterarSituacao(produto.id, 'ATIVO'), 'Produto ativado.');
  }

  confirmar(acao: Confirmacao['acao'], produto: Produto): void {
    this.confirmacao = { acao, produto };
  }

  executarConfirmacao(): void {
    if (!this.confirmacao) return;
    const { acao, produto } = this.confirmacao;
    if (acao === 'inativar') {
      this.executar(this.produtoService.alterarSituacao(produto.id, 'INATIVO'), 'Produto inativado.');
      return;
    }
    // Excluir o único item da página volta uma página, senão a lista ficaria vazia.
    const pagina = this.paginacao?.pagina ?? 1;
    const voltarPara = this.produtos.length === 1 && pagina > 1 ? pagina - 1 : null;
    this.executar(this.produtoService.excluir(produto.id), 'Produto excluído.', voltarPara);
  }

  private executar(acao$: Observable<unknown>, sucesso: string, voltarPara: number | null = null): void {
    if (this.processando) return;
    this.processando = true;
    acao$.pipe(takeUntil(this.destruir$)).subscribe({
      next: () => {
        this.processando = false;
        this.confirmacao = null;
        this.mensagens.exibir(sucesso, 'success');
        if (voltarPara) this.irPara(voltarPara);
        else this.tentarDeNovo();
      },
      error: (erro) => {
        this.processando = false;
        this.confirmacao = null;
        this.mensagens.exibir(mensagemDoErro(erro), 'danger');
        // O item sumiu (alguém excluiu): a lista é atualizada.
        if ((erro as HttpErrorResponse).status === 404) this.tentarDeNovo();
      },
    });
  }

  private buscarNoBff(filtro: FiltroProdutos): Observable<Resposta> {
    return this.produtoService.listar(filtro).pipe(
      map((lista): Resposta => ({ lista })),
      catchError((erro: HttpErrorResponse) => of<Resposta>({ erro })),
    );
  }

  private receber(resposta: Resposta): void {
    if ('erro' in resposta) {
      this.estado = resposta.erro.status === 503 ? 'fora' : 'erro';
      this.mensagemErro = mensagemDoErro(resposta.erro, 'Não foi possível carregar os produtos.');
      this.produtos = [];
      this.paginacao = null;
      return;
    }
    const { dados, paginacao } = resposta.lista;
    // Página além da última (URL digitada ou itens apagados por outra pessoa): vai para a última, com os mesmos filtros.
    if (!dados.length && paginacao && paginacao.total > 0 && paginacao.pagina > paginacao.totalPaginas) {
      const { busca, situacao } = this.filtros.getRawValue();
      this.navegar(busca, situacao, paginacao.totalPaginas);
      return;
    }
    this.estado = 'pronto';
    this.produtos = dados;
    this.paginacao = paginacao;
  }

  private navegar(busca: string, situacao: SituacaoProduto | '', pagina: number): void {
    this.router.navigate([], {
      relativeTo: this.rota,
      queryParams: { busca: busca || null, situacao: situacao || null, pagina: pagina > 1 ? pagina : null },
    });
  }
}

/** A URL pode ser digitada à mão: valor fora do contrato é ignorado. */
function filtroDaUrl(parametros: ParamMap): FiltroProdutos {
  const busca = (parametros.get('busca') ?? '').trim().slice(0, 120);
  const situacao = SITUACOES_PRODUTO.find((s) => s === parametros.get('situacao'));
  const pagina = Number(parametros.get('pagina'));
  return {
    busca: busca || undefined,
    situacao,
    pagina: Number.isInteger(pagina) && pagina > 1 ? pagina : 1,
    limite: LIMITE,
  };
}
