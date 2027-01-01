import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { ROTA_INICIAL_PRIVADA } from '../../core/auth/rota-inicial';

/** Área logada (`/app`): cada assunto é um módulo lazy próprio. */
const rotas: Routes = [
  { path: '', pathMatch: 'full', redirectTo: ROTA_INICIAL_PRIVADA },
  // EXEMPLO: apague junto com a feature produto.
  { path: 'produtos', loadChildren: () => import('./produto/produto.module').then((m) => m.ProdutoModule) },
];

@NgModule({
  imports: [RouterModule.forChild(rotas)],
})
export class PrivadoModule {}
