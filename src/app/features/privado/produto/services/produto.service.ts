import { Injectable } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { environment } from '../../../../../environments/environment';
import { paraParams } from '../../../../core/http/params.util';
import { ListaPaginada, pegarListaPaginada, pegarPrimeiro } from '../../../../core/http/retorno.util';
import { SEM_AVISO_DE_ERRO } from '../../../../core/http/sem-aviso-de-erro.token';
import { FiltroProdutos, Produto, ProdutoRequest, SituacaoProduto } from '../../../../core/models/produto.model';
import { Retorno } from '../../../../core/models/retorno.model';

// As duas telas mostram o próprio erro: sem o toast geral por cima.
const semAviso = () => new HttpContext().set(SEM_AVISO_DE_ERRO, true);

/** EXEMPLO: rotas `/produtos` do BFF. */
@Injectable({ providedIn: 'root' })
export class ProdutoService {
  private readonly url = `${environment.apiUrl}/produtos`;

  constructor(private readonly http: HttpClient) {}

  listar(filtro: FiltroProdutos): Observable<ListaPaginada<Produto>> {
    return this.http
      .get<Retorno<Produto>>(this.url, { params: paraParams(filtro), context: semAviso() })
      .pipe(pegarListaPaginada());
  }

  obter(id: string): Observable<Produto> {
    return this.http.get<Retorno<Produto>>(this.urlDe(id), { context: semAviso() }).pipe(pegarPrimeiro());
  }

  criar(produto: ProdutoRequest): Observable<Produto> {
    return this.http.post<Retorno<Produto>>(this.url, produto, { context: semAviso() }).pipe(pegarPrimeiro());
  }

  atualizar(id: string, produto: ProdutoRequest): Observable<Produto> {
    return this.http.put<Retorno<Produto>>(this.urlDe(id), produto, { context: semAviso() }).pipe(pegarPrimeiro());
  }

  alterarSituacao(id: string, situacao: SituacaoProduto): Observable<Produto> {
    return this.http
      .patch<Retorno<Produto>>(`${this.urlDe(id)}/situacao`, { situacao }, { context: semAviso() })
      .pipe(pegarPrimeiro());
  }

  excluir(id: string): Observable<void> {
    return this.http.delete<Retorno<never>>(this.urlDe(id), { context: semAviso() }).pipe(map(() => undefined));
  }

  private urlDe(id: string): string {
    return `${this.url}/${encodeURIComponent(id)}`;
  }
}
