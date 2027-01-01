import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { environment } from '../../../../../environments/environment';
import { AutenticacaoService } from '../../../../core/auth/autenticacao.service';
import { FormaLogin } from '../../../../core/models/forma-login.model';
import { FormasLoginService } from '../../services/formas-login.service';

export interface BotaoLogin {
  forma: string;
  texto: string;
  icone: string;
}

const PROVEDORES: Record<string, { nome: string; icone: string }> = {
  google: { nome: 'Google', icone: 'bi-google' },
  meta: { nome: 'Facebook', icone: 'bi-facebook' },
  github: { nome: 'GitHub', icone: 'bi-github' },
  microsoft: { nome: 'Microsoft', icone: 'bi-microsoft' },
};

export function botaoDaForma(forma: FormaLogin): BotaoLogin {
  const conhecido = PROVEDORES[forma.id];
  return {
    forma: forma.id,
    texto: `Entrar com ${conhecido?.nome ?? forma.nome}`,
    icone: conhecido?.icone ?? 'bi-box-arrow-in-right',
  };
}

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
})
export class LoginComponent implements OnInit, OnDestroy {
  readonly motivo: string;
  readonly opcoes = environment.login;
  estado: 'carregando' | 'pronto' | 'fora' = 'carregando';
  botoes: BotaoLogin[] = [];
  private readonly destruir$ = new Subject<void>();

  constructor(
    private readonly auth: AutenticacaoService,
    private readonly formas: FormasLoginService,
    private readonly router: Router,
    rota: ActivatedRoute,
  ) {
    this.motivo = rota.snapshot.queryParamMap.get('motivo') ?? '';
  }

  ngOnInit(): void {
    // Quem já está logado (ou tem token válido) segue direto para o destino.
    this.auth
      .sessaoPronta()
      .pipe(takeUntil(this.destruir$))
      .subscribe((sessao) => {
        if (sessao) this.router.navigateByUrl(this.auth.consumirRotaPosLogin());
      });
    this.carregarFormas();
  }

  ngOnDestroy(): void {
    this.destruir$.next();
    this.destruir$.complete();
  }

  carregarFormas(): void {
    this.estado = 'carregando';
    this.formas
      .listar()
      .pipe(takeUntil(this.destruir$))
      .subscribe({
        next: (formas) => {
          this.botoes = formas.map(botaoDaForma);
          this.estado = 'pronto';
        },
        error: () => (this.estado = 'fora'),
      });
  }

  get semNenhumaForma(): boolean {
    return !this.botoes.length && !this.opcoes.celular && !this.opcoes.contaDeTeste;
  }

  entrar(forma: string): void {
    this.auth.iniciarLogin(forma);
  }

  /** Só em desenvolvimento (`login.contaDeTeste`): o formulário de e-mail e senha do servico-autenticacao local. */
  entrarComContaDeTeste(): void {
    this.auth.iniciarLogin('interno');
  }
}
