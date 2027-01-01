import { Component, OnDestroy } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, Subscription, interval } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { AutenticacaoService } from '../../../../core/auth/autenticacao.service';
import { mensagemDoErro } from '../../../../core/http/retorno.util';
import { telefone } from '../../../../core/utils/validadores';
import { campoInvalido } from '../../../../shared/components/erro-campo/erro-campo.component';
import { LoginCelularService } from '../../services/login-celular.service';

/**
 * Entrar (ou criar a conta) pelo celular: nome + celular, código de 6 dígitos no WhatsApp, logado.
 * Sem SMS: se o código não chegar, a pessoa pede de novo (depois do tempo de espera).
 */
@Component({
  selector: 'app-login-celular',
  templateUrl: './login-celular.component.html',
})
export class LoginCelularComponent implements OnDestroy {
  readonly dados = new FormGroup({
    nome: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(2), Validators.maxLength(120)] }),
    telefone: new FormControl('', { nonNullable: true, validators: [Validators.required, telefone()] }),
  });
  readonly codigo = new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/^\d{6}$/)] });
  /** O `(ngSubmit)` depende do FormGroupDirective: a etapa do código também é um FormGroup. */
  readonly formCodigo = new FormGroup({ codigo: this.codigo });

  etapa: 'dados' | 'codigo' = 'dados';
  enviando = false;
  erro: string | null = '';
  aviso = '';
  codigoDev = '';
  reenviarEm = 0;

  readonly invalido = campoInvalido;
  private relogio?: Subscription;
  private readonly destruir$ = new Subject<void>();

  constructor(
    private readonly celular: LoginCelularService,
    private readonly auth: AutenticacaoService,
    private readonly router: Router,
  ) {}

  enviarCodigo(): void {
    if (this.dados.invalid) {
      this.dados.markAllAsTouched();
      return;
    }
    this.enviando = true;
    this.erro = '';
    this.celular
      .pedirCodigo(this.dados.controls.telefone.value)
      .pipe(takeUntil(this.destruir$))
      .subscribe({
        next: (r) => {
          this.enviando = false;
          this.etapa = 'codigo';
          this.aviso = r.mensagem;
          this.codigoDev = r.codigoDev ?? '';
          this.codigo.reset('');
          this.contarReenvio(r.reenviarEmSegundos);
        },
        error: (e) => {
          this.enviando = false;
          this.erro = mensagemDoErro(e, 'Não foi possível enviar o código. Tente de novo.');
          // 429: o auth diz em quantos segundos dá para pedir outro código.
          const segundos = Number(e?.error?.segundos);
          if (e?.status === 429 && segundos > 0) this.contarReenvio(segundos);
        },
      });
  }

  entrar(): void {
    if (this.formCodigo.invalid) {
      this.formCodigo.markAllAsTouched();
      return;
    }
    this.enviando = true;
    this.erro = '';
    const { telefone: tel, nome } = this.dados.getRawValue();
    this.celular
      .entrar(tel, this.codigo.value, nome)
      .pipe(takeUntil(this.destruir$))
      .subscribe({
        next: (sessao) => {
          this.enviando = false;
          if (sessao) this.router.navigateByUrl(this.auth.consumirRotaPosLogin());
          else this.erro = 'Não foi possível entrar. Tente de novo.';
        },
        error: (e) => {
          this.enviando = false;
          this.erro = mensagemDoErro(e, 'Não foi possível entrar. Tente de novo.');
        },
      });
  }

  trocarNumero(): void {
    this.etapa = 'dados';
    this.erro = '';
    this.codigoDev = '';
  }

  private contarReenvio(segundos: number): void {
    this.relogio?.unsubscribe();
    this.reenviarEm = segundos;
    this.relogio = interval(1000)
      .pipe(takeUntil(this.destruir$))
      .subscribe(() => {
        this.reenviarEm = Math.max(0, this.reenviarEm - 1);
        if (!this.reenviarEm) this.relogio?.unsubscribe();
      });
  }

  ngOnDestroy(): void {
    this.relogio?.unsubscribe();
    this.destruir$.next();
    this.destruir$.complete();
  }
}
