import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../../shared/shared.module';
import { PaginaHomeComponent } from './pages/home/pagina-home.component';
import { PaginaTermosUsoComponent } from './pages/termos-uso/pagina-termos-uso.component';

const rotas: Routes = [
  { path: '', component: PaginaHomeComponent, pathMatch: 'full', title: 'Template' },
  { path: 'termos-uso', component: PaginaTermosUsoComponent, title: 'Termos de uso - Template' },
];

@NgModule({
  declarations: [PaginaHomeComponent, PaginaTermosUsoComponent],
  imports: [SharedModule, RouterModule.forChild(rotas)],
})
export class PublicoModule {}
