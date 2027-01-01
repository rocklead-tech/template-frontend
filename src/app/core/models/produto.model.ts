/** EXEMPLO: models do Produto. Apague junto com a feature (README, "Apagar o exemplo Produto"). */

/** Os mesmos valores do BFF. */
export type SituacaoProduto = 'ATIVO' | 'INATIVO';

export const SITUACOES_PRODUTO: readonly SituacaoProduto[] = ['ATIVO', 'INATIVO'];

export const ROTULO_SITUACAO_PRODUTO: Record<SituacaoProduto, string> = {
  ATIVO: 'Ativo',
  INATIVO: 'Inativo',
};

/** ProdutoResponse do BFF. */
export interface Produto {
  /** Texto opaco (cifrado pelo BFF): nunca converter, comparar com número nem mostrar. */
  id: string;
  codigo: string;
  nome: string;
  descricao: string | null;
  preco: number;
  situacao: SituacaoProduto;
  /** Instante ISO UTC. */
  criadoEm: string;
  /** Instante ISO UTC. */
  atualizadoEm: string;
}

/** ProdutoRequest do BFF. Sem `situacao`: na criação vale ATIVO; na alteração, mantém a atual. */
export interface ProdutoRequest {
  codigo: string;
  nome: string;
  descricao?: string | null;
  preco: number;
  situacao?: SituacaoProduto;
}

/** Query de `GET /produtos`. */
export interface FiltroProdutos {
  /** Parte do nome ou do código (máx. 120). */
  busca?: string;
  situacao?: SituacaoProduto;
  pagina?: number;
  limite?: number;
}
