import { HttpErrorResponse } from '@angular/common/http';
import { Component, ElementRef, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { codigoDoErro, mensagemDoErro } from '../../../../../core/http/retorno.util';
import { Produto, ProdutoRequest, ROTULO_SITUACAO_PRODUTO, SituacaoProduto } from '../../../../../core/models/produto.model';
import { MensagemService } from '../../../../../core/services/mensagem.service';
import { codigoSimples, textoAparado } from '../../../../../core/utils/validadores';
import { campoInvalido } from '../../../../../shared/components/erro-campo/erro-campo.component';
import { ProdutoService } from '../../services/produto.service';

export const PRECO_MAXIMO = 9999999999.99;

type NomeCampo = 'codigo' | 'nome' | 'preco' | 'descricao';

export interface ItemPendencia {
  campo: NomeCampo;
  rotulo: string;
  ok: boolean;
}

/** EXEMPLO de formulário: cadastro (`novo`) e edição (`:id`), com blocos, prévia e lista do que falta. */
@Component({
  selector: 'app-produto-form',
  templateUrl: './produto-form.component.html',
  styleUrls: ['./produto-form.component.scss'],
})
export class ProdutoFormComponent implements OnInit, OnDestroy {
  // Os limites são os do ProdutoRequest do BFF.
  readonly form = new FormGroup({
    codigo: new FormControl('', { nonNullable: true, validators: [textoAparado(1, 40), codigoSimples()] }),
    nome: new FormControl('', { nonNullable: true, validators: [textoAparado(2, 120)] }),
    preco: new FormControl<number | null>(null, [Validators.required, Validators.min(0), Validators.max(PRECO_MAXIMO)]),
    descricao: new FormControl('', { nonNullable: true, validators: [textoAparado(0, 1000)] }),
  });
  readonly rotulos = ROTULO_SITUACAO_PRODUTO;
  readonly invalido = campoInvalido;

  /** `null` no cadastro. */
  id: string | null = null;
  produto: Produto | null = null;
  estado: 'carregando' | 'pronto' | 'nao-encontrado' | 'erro' | 'fora' = 'carregando';
  mensagemCarga = '';
  erro: string | null = null;
  erroCodigo = '';
  salvando = false;
  confirmacao: 'excluir' | 'inativar' | null = null;

  private readonly destruir$ = new Subject<void>();

  constructor(
    private readonly produtos: ProdutoService,
    private readonly mensagens: MensagemService,
    private readonly rota: ActivatedRoute,
    private readonly router: Router,
    private readonly elemento: ElementRef<HTMLElement>,
  ) {}

  ngOnInit(): void {
    this.id = this.rota.snapshot.paramMap.get('id');
    if (this.id) this.carregar();
    else this.estado = 'pronto';
  }

  ngOnDestroy(): void {
    this.destruir$.next();
    this.destruir$.complete();
  }

  get novo(): boolean {
    return !this.id;
  }

  /** Espelha os validadores: nada além do que o salvar exige. */
  get pendencias(): ItemPendencia[] {
    const { codigo, nome, preco, descricao } = this.form.controls;
    const itens: ItemPendencia[] = [
      { campo: 'codigo', rotulo: 'Código', ok: codigo.valid },
      { campo: 'nome', rotulo: 'Nome', ok: nome.valid },
      { campo: 'preco', rotulo: 'Preço', ok: preco.valid },
    ];
    if (descricao.invalid) itens.push({ campo: 'descricao', rotulo: 'Descrição até 1.000 caracteres', ok: false });
    return itens;
  }

  focar(campo: NomeCampo): void {
    this.elemento.nativeElement.querySelector<HTMLElement>(`#${campo}`)?.focus();
  }

  carregar(): void {
    if (!this.id) return;
    this.estado = 'carregando';
    this.produtos
      .obter(this.id)
      .pipe(takeUntil(this.destruir$))
      .subscribe({
        next: (produto) => {
          this.preencher(produto);
          this.estado = 'pronto';
        },
        error: (erro: HttpErrorResponse) => {
          const semProduto = erro.status === 404 || codigoDoErro(erro) === 'ID_INVALIDO';
          this.estado = semProduto ? 'nao-encontrado' : erro.status === 503 ? 'fora' : 'erro';
          this.mensagemCarga = mensagemDoErro(erro, 'Não foi possível carregar o produto.');
        },
      });
  }

  salvar(): void {
    if (this.salvando) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      const primeiro = this.pendencias.find((p) => !p.ok);
      if (primeiro) this.focar(primeiro.campo);
      return;
    }
    this.salvando = true;
    this.erro = null;
    const pedido = this.montarPedido();
    const salvar$ = this.id ? this.produtos.atualizar(this.id, pedido) : this.produtos.criar(pedido);
    salvar$.pipe(takeUntil(this.destruir$)).subscribe({
      next: (produto) => {
        this.salvando = false;
        if (this.novo) {
          this.mensagens.exibir('Produto cadastrado.', 'success');
          this.router.navigate(['/app/produtos', produto.id], { replaceUrl: true });
          return;
        }
        this.preencher(produto);
        this.mensagens.exibir('Produto atualizado.', 'success');
      },
      error: (erro) => {
        this.salvando = false;
        this.tratarErro(erro);
      },
    });
  }

  ativar(): void {
    this.alterarSituacao('ATIVO', 'Produto ativado.');
  }

  executarConfirmacao(): void {
    if (this.confirmacao === 'inativar') this.alterarSituacao('INATIVO', 'Produto inativado.');
    else if (this.confirmacao === 'excluir') this.excluir();
  }

  private alterarSituacao(situacao: SituacaoProduto, sucesso: string): void {
    if (!this.id || this.salvando) return;
    this.salvando = true;
    this.erro = null;
    this.produtos
      .alterarSituacao(this.id, situacao)
      .pipe(takeUntil(this.destruir$))
      .subscribe({
        next: (produto) => {
          this.salvando = false;
          this.confirmacao = null;
          // Só a situação muda: o que a pessoa já digitou e não salvou continua no formulário.
          this.produto = produto;
          this.mensagens.exibir(sucesso, 'success');
        },
        error: (erro) => {
          this.salvando = false;
          this.confirmacao = null;
          this.tratarErro(erro);
        },
      });
  }

  private excluir(): void {
    if (!this.id || this.salvando) return;
    this.salvando = true;
    this.erro = null;
    this.produtos
      .excluir(this.id)
      .pipe(takeUntil(this.destruir$))
      .subscribe({
        next: () => {
          this.salvando = false;
          this.confirmacao = null;
          this.mensagens.exibir('Produto excluído.', 'success');
          this.router.navigate(['/app/produtos']);
        },
        error: (erro) => {
          this.salvando = false;
          this.confirmacao = null;
          this.tratarErro(erro);
        },
      });
  }

  private preencher(produto: Produto): void {
    this.produto = produto;
    this.erroCodigo = '';
    this.form.reset({
      codigo: produto.codigo,
      nome: produto.nome,
      preco: produto.preco,
      descricao: produto.descricao ?? '',
    });
  }

  /** Sem `situacao`: o BFF cria como ATIVO e mantém a atual na alteração. */
  private montarPedido(): ProdutoRequest {
    const { codigo, nome, preco, descricao } = this.form.getRawValue();
    return {
      codigo: codigo.trim(),
      nome: nome.trim(),
      preco: preco ?? 0,
      descricao: descricao.trim() || null,
    };
  }

  private tratarErro(erro: unknown): void {
    const mensagem = mensagemDoErro(erro);
    if (codigoDoErro(erro) === 'PRODUTO_CODIGO_EM_USO') {
      const codigo = this.form.controls.codigo;
      this.erroCodigo = mensagem;
      // O erro some sozinho quando a pessoa muda o código (os validadores rodam de novo).
      codigo.setErrors({ emUso: true });
      codigo.markAsTouched();
      this.focar('codigo');
      return;
    }
    this.erro = mensagem;
  }
}
