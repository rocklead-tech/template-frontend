import { NgModule, Optional, SkipSelf } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';

@NgModule({
  imports: [CommonModule, HttpClientModule],
  exports: [HttpClientModule],
})
export class CoreModule {
  constructor(@Optional() @SkipSelf() pai?: CoreModule) {
    if (pai) throw new Error('CoreModule já foi carregado. Importe-o apenas no AppModule.');
  }
}
