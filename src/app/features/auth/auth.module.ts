import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../../shared/shared.module';
import { CallbackComponent } from './pages/callback/callback.component';
import { LoginCelularComponent } from './pages/login-celular/login-celular.component';
import { LoginComponent } from './pages/login/login.component';

const rotas: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent, title: 'Entrar - Template' },
  { path: 'celular', component: LoginCelularComponent, title: 'Entrar pelo celular - Template' },
  { path: 'callback', component: CallbackComponent, title: 'Entrando - Template' },
];

@NgModule({
  declarations: [LoginComponent, LoginCelularComponent, CallbackComponent],
  imports: [SharedModule, RouterModule.forChild(rotas)],
})
export class AuthModule {}
