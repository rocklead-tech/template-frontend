import { LOCALE_ID, NgModule } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { BrowserModule } from '@angular/platform-browser';
import { HTTP_INTERCEPTORS } from '@angular/common/http';

import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';
import { CoreModule } from './core/core.module';
import { AutenticacaoInterceptor } from './core/http/autenticacao.interceptor';
import { CarregamentoGlobalInterceptor } from './core/http/carregamento-global.interceptor';
import { ErroInterceptor } from './core/http/erro.interceptor';
import { LayoutsModule } from './layouts/layouts.module';
import { SharedModule } from './shared/shared.module';

// Números e moeda dos pipes do Angular no formato do Brasil ("1.234,56"). Sem isto, o padrão é en-US.
registerLocaleData(localePt);

@NgModule({
  declarations: [AppComponent],
  imports: [BrowserModule, CoreModule, SharedModule, LayoutsModule, AppRoutingModule],
  providers: [
    { provide: LOCALE_ID, useValue: 'pt-BR' },
    // A ordem é a da cadeia: a tela de carregamento envolve as demais chamadas.
    { provide: HTTP_INTERCEPTORS, useClass: CarregamentoGlobalInterceptor, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: AutenticacaoInterceptor, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: ErroInterceptor, multi: true },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
