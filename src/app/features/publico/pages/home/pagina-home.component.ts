import { Component } from '@angular/core';
import { Observable } from 'rxjs';

import { AutenticacaoService } from '../../../../core/auth/autenticacao.service';
import { ROTA_INICIAL_PRIVADA } from '../../../../core/auth/rota-inicial';
import { SessaoUsuario } from '../../../../core/models/sessao-usuario.model';

/** Home institucional: hero, três pilares e a faixa de chamada. Os textos são modelo: troque pelos do projeto. */
@Component({
  selector: 'app-pagina-home',
  templateUrl: './pagina-home.component.html',
  styleUrls: ['./pagina-home.component.scss'],
})
export class PaginaHomeComponent {
  readonly rotaPainel = ROTA_INICIAL_PRIVADA;
  readonly sessao$: Observable<SessaoUsuario | null>;

  readonly pilares = [
    { icone: 'bi-shield-check', titulo: 'Acesso seguro', texto: 'Cada pessoa entra com a própria conta, sem senha guardada no sistema.' },
    { icone: 'bi-phone', titulo: 'No computador e no celular', texto: 'As telas se ajustam ao aparelho, sem instalar nada.' },
    { icone: 'bi-layers', titulo: 'Pronto para crescer', texto: 'Cada assunto é um módulo: novas telas entram sem mexer nas que já existem.' },
  ];

  constructor(auth: AutenticacaoService) {
    this.sessao$ = auth.sessao$;
  }
}
