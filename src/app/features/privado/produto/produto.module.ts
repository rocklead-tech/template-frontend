/**
 * EXEMPLO: esta feature (Produtos) existe só para mostrar o padrão de lista e formulário. Projeto novo cria a própria
 * tela e APAGA esta pasta: lista exata em README.md, "Apagar o exemplo Produto".
 */
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../../../shared/shared.module';
import { ListaProdutosComponent } from './pages/lista-produtos/lista-produtos.component';
import { ProdutoFormComponent } from './pages/produto-form/produto-form.component';

const rotas: Routes = [
  { path: '', component: ListaProdutosComponent, title: 'Produtos - Template' },
  { path: 'novo', component: ProdutoFormComponent, title: 'Novo produto - Template' },
  { path: ':id', component: ProdutoFormComponent, title: 'Dados do produto - Template' },
];

@NgModule({
  declarations: [ListaProdutosComponent, ProdutoFormComponent],
  imports: [SharedModule, RouterModule.forChild(rotas)],
})
export class ProdutoModule {}
