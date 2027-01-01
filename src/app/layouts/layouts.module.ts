import { NgModule } from '@angular/core';

import { SharedModule } from '../shared/shared.module';
import { PrivadoLayoutComponent } from './privado-layout/privado-layout.component';
import { PublicoLayoutComponent } from './publico-layout/publico-layout.component';

@NgModule({
  declarations: [PublicoLayoutComponent, PrivadoLayoutComponent],
  imports: [SharedModule],
  exports: [PublicoLayoutComponent, PrivadoLayoutComponent],
})
export class LayoutsModule {}
