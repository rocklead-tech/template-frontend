import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <app-mensagem></app-mensagem>
    <app-carregamento-global></app-carregamento-global>
    <router-outlet></router-outlet>
  `,
})
export class AppComponent {}
