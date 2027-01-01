import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { AutenticacaoGuard } from './core/auth/autenticacao.guard';
import { PrivadoLayoutComponent } from './layouts/privado-layout/privado-layout.component';
import { PublicoLayoutComponent } from './layouts/publico-layout/publico-layout.component';

const rotas: Routes = [
  { path: 'auth', loadChildren: () => import('./features/auth/auth.module').then((m) => m.AuthModule) },
  {
    path: 'app',
    component: PrivadoLayoutComponent,
    canActivate: [AutenticacaoGuard],
    loadChildren: () => import('./features/privado/privado.module').then((m) => m.PrivadoModule),
  },
  {
    path: '',
    component: PublicoLayoutComponent,
    loadChildren: () => import('./features/publico/publico.module').then((m) => m.PublicoModule),
  },
  { path: '**', redirectTo: '' },
];

@NgModule({
  imports: [RouterModule.forRoot(rotas, { scrollPositionRestoration: 'top', anchorScrolling: 'enabled' })],
  exports: [RouterModule],
})
export class AppRoutingModule {}
