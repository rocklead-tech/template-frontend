import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable, of, Subject } from 'rxjs';
import { switchMap, takeUntil } from 'rxjs/operators';

import { AutenticacaoService } from '../../../../core/auth/autenticacao.service';
import { mensagemDoErro } from '../../../../core/http/retorno.util';

const CANCELADO = 'Você cancelou o login. Escolha outra forma de entrar ou tente de novo.';
const ERRO_PROVEDOR = 'O login não foi concluído. Tente de novo ou escolha outra forma de entrar.';

/** Volta do login: pega o token na URL, monta a sessão e leva ao destino guardado. */
@Component({
  selector: 'app-callback',
  template: `
    <div class="auth-pagina text-center">
      <div *ngIf="!erro" class="spinner-border text-primary" role="status"></div>
      <p class="mt-3" [class.text-muted]="!erro" [class.text-danger]="erro" [attr.role]="erro ? 'alert' : null">{{ mensagem }}</p>
      <a *ngIf="erro" class="btn btn-outline-secondary" routerLink="/auth/login">Voltar para o login</a>
    </div>
  `,
})
export class CallbackComponent implements OnInit, OnDestroy {
  mensagem = 'Processando o login...';
  erro = false;
  private readonly destruir$ = new Subject<void>();

  constructor(
    private readonly rota: ActivatedRoute,
    private readonly router: Router,
    private readonly auth: AutenticacaoService,
  ) {}

  ngOnInit(): void {
    const parametros = this.rota.snapshot.queryParamMap;
    const tokenDireto = parametros.get('token');

    // O provedor voltou com erro, ex.: a pessoa cancelou: o auth repassa `error` ao aplicativo.
    const erroProvedor = parametros.get('error');
    if (erroProvedor) {
      this.falhar(erroProvedor === 'access_denied' ? CANCELADO : ERRO_PROVEDOR);
      return;
    }

    let token$: Observable<string>;
    if (tokenDireto) {
      token$ = of(tokenDireto);
    } else {
      const query: Record<string, string> = {};
      parametros.keys.forEach((k) => {
        const v = parametros.get(k);
        if (v) query[k] = v;
      });
      if (!Object.keys(query).length) {
        this.falhar('O retorno do login veio sem dados. Tente entrar de novo.');
        return;
      }
      token$ = this.auth.processarCallback(query);
    }

    token$
      .pipe(
        switchMap((token) => this.auth.completarLoginComToken(token)),
        takeUntil(this.destruir$),
      )
      .subscribe({
        next: (sessao) => {
          if (sessao) this.router.navigateByUrl(this.auth.consumirRotaPosLogin(), { replaceUrl: true });
          else this.falhar('Não foi possível concluir o login. Tente de novo.');
        },
        error: (e) => this.falhar(mensagemDoErro(e, 'Não foi possível concluir o login. Tente de novo.')),
      });
  }

  ngOnDestroy(): void {
    this.destruir$.next();
    this.destruir$.complete();
  }

  private falhar(mensagem: string): void {
    this.erro = true;
    this.mensagem = mensagem;
  }
}
