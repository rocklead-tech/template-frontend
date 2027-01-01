import { DOCUMENT } from '@angular/common';
import { Inject, Injectable } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { catchError, finalize, map, shareReplay, tap } from 'rxjs/operators';

import { environment } from '../../../environments/environment';
import { SEM_CARREGAMENTO_GLOBAL } from '../http/carregamento-global.interceptor';
import { SEM_AVISO_DE_ERRO } from '../http/sem-aviso-de-erro.token';
import { pegarPrimeiro } from '../http/retorno.util';
import { Retorno } from '../models/retorno.model';
import { SessaoUsuario } from '../models/sessao-usuario.model';
import { Usuario } from '../models/usuario.model';
import { linkInterno } from '../utils/link.util';
import { ROTA_INICIAL_PRIVADA } from './rota-inicial';

const CHAVE_TOKEN = 'template.token';
const CHAVE_POS_LOGIN = 'template.posLogin';
const VALIDADE_POS_LOGIN_MS = 15 * 60 * 1000;

// Chamadas de sessão que rodam sozinhas: sem a tela "Aguarde, processando..." e sem toast de erro.
const contextoSessao = () => new HttpContext().set(SEM_CARREGAMENTO_GLOBAL, true).set(SEM_AVISO_DE_ERRO, true);

/**
 * Sessão do aplicativo. O token vem do servico-autenticacao e fica em `template.token`; o BFF valida o token e devolve a
 * sessão (`POST /autenticacao/logar`). Dados do usuário não vão ao localStorage.
 */
@Injectable({ providedIn: 'root' })
export class AutenticacaoService {
  private readonly _sessao$ = new BehaviorSubject<SessaoUsuario | null>(null);
  readonly sessao$ = this._sessao$.asObservable();

  /** Validação do token salvo em andamento: chamadas simultâneas (construtor, guards) compartilham o mesmo pedido. */
  private validando$: Observable<SessaoUsuario | null> | null = null;

  constructor(
    private readonly http: HttpClient,
    @Inject(DOCUMENT) private readonly documento: Document,
  ) {
    // Valida o token salvo DEPOIS de terminar a construção: os interceptors HTTP injetam este serviço, e chamar
    // o HttpClient aqui dentro dá dependência circular (NG0200).
    if (this.token()) queueMicrotask(() => this.validarTokenAtual().subscribe());
  }

  token(): string | null {
    return localStorage.getItem(CHAVE_TOKEN);
  }

  estaLogado(): boolean {
    return !!this._sessao$.value;
  }

  ehAdmin(): boolean {
    return this._sessao$.value?.admin ?? false;
  }

  usuario(): Usuario | null {
    return this._sessao$.value?.usuario ?? null;
  }

  /**
   * Sessão já carregada; se ainda não, espera a validação do token (os guards rodam antes de a abertura terminar e
   * não podem decidir sem saber quem é o usuário).
   */
  sessaoPronta(): Observable<SessaoUsuario | null> {
    if (this._sessao$.value) return of(this._sessao$.value);
    return this.token() ? this.validarTokenAtual() : of(null);
  }

  /** `GET /autenticacao/logado` com o token salvo. 401 limpa a sessão; outro erro mantém o token e fica sem sessão. */
  validarTokenAtual(): Observable<SessaoUsuario | null> {
    if (!this.token()) {
      this._sessao$.next(null);
      return of(null);
    }
    if (this.validando$) return this.validando$;
    this.validando$ = this.http
      .get<Retorno<SessaoUsuario>>(`${environment.apiUrl}/autenticacao/logado`, { context: contextoSessao() })
      .pipe(
        pegarPrimeiro(),
        tap((sessao) => this._sessao$.next(sessao ?? null)),
        map((sessao) => sessao ?? null),
        catchError((erro: { status?: number }) => {
          if (erro?.status === 401) this.limparLocal();
          return of(null);
        }),
        finalize(() => (this.validando$ = null)),
        shareReplay({ bufferSize: 1, refCount: false }),
      );
    return this.validando$;
  }

  /**
   * Vai ao servico-autenticacao entrar pela `forma` escolhida (google, meta, github, microsoft ou `interno`, a conta de
   * teste local). O `destino` (rota do app) é guardado para depois do callback.
   */
  iniciarLogin(forma: string, destino?: string): void {
    if (destino) this.definirRotaPosLogin(destino);
    const redirect = encodeURIComponent(environment.redirectAposLogin);
    this.documento.location.href = `${environment.apiAuthUrl}/auth?id=${environment.aplicativoId}&forma=${encodeURIComponent(forma)}&redirect=${redirect}`;
  }

  /** Troca o código do callback (parâmetros que o auth devolveu na URL) por um token. */
  processarCallback(query: Record<string, string>): Observable<string> {
    return this.http
      .post<{ token: string }>(`${environment.apiAuthUrl}/processar-callback`, query)
      .pipe(map((r) => r.token));
  }

  /** Guarda o token, monta a sessão no BFF e a publica. Erro: limpa o token e repassa o erro. */
  completarLoginComToken(token: string): Observable<SessaoUsuario | null> {
    localStorage.setItem(CHAVE_TOKEN, token);
    return this.http
      .post<Retorno<SessaoUsuario>>(
        `${environment.apiUrl}/autenticacao/logar`,
        {},
        { headers: { Authorization: `Bearer ${token}` }, context: contextoSessao() },
      )
      .pipe(
        pegarPrimeiro(),
        tap((sessao) => this._sessao$.next(sessao ?? null)),
        map((sessao) => sessao ?? null),
        catchError((erro) => {
          this.limparLocal();
          return throwError(() => erro);
        }),
      );
  }

  /** Sai: encerra a sessão no BFF e revoga o token no auth (erro em qualquer uma não impede sair) e limpa o aparelho. */
  sair(): void {
    const token = this.token();
    if (token) {
      const cabecalho = { Authorization: `Bearer ${token}` };
      this.http
        .post(`${environment.apiUrl}/autenticacao/sair`, {}, { headers: cabecalho, context: contextoSessao() })
        .pipe(catchError(() => of(null)))
        .subscribe();
      this.http
        .post(`${environment.apiAuthUrl}/sair`, { token }, { context: contextoSessao() })
        .pipe(catchError(() => of(null)))
        .subscribe();
    }
    this.limparLocal();
  }

  /** Destino depois do login. Vale por 15 min: uma intenção antiga não pode levar a pessoa a uma tela que ela não escolheu agora. */
  definirRotaPosLogin(rota: string): void {
    localStorage.setItem(CHAVE_POS_LOGIN, JSON.stringify({ rota, em: Date.now() }));
  }

  consumirRotaPosLogin(): string {
    const rota = lerRotaPosLogin(localStorage.getItem(CHAVE_POS_LOGIN));
    localStorage.removeItem(CHAVE_POS_LOGIN);
    return rota ?? ROTA_INICIAL_PRIVADA;
  }

  /** Apaga token, destino e sessão. */
  private limparLocal(): void {
    localStorage.removeItem(CHAVE_TOKEN);
    localStorage.removeItem(CHAVE_POS_LOGIN);
    this._sessao$.next(null);
  }
}

/** Rota gravada, se ainda estiver na validade e for uma rota interna (começa com uma barra só). */
function lerRotaPosLogin(bruto: string | null): string | null {
  if (!bruto) return null;
  try {
    const { rota, em } = JSON.parse(bruto) as { rota?: unknown; em?: unknown };
    const valida =
      typeof rota === 'string' && !!linkInterno(rota) && typeof em === 'number' && Date.now() - em < VALIDADE_POS_LOGIN_MS;
    return valida ? (rota as string) : null;
  } catch {
    return null;
  }
}
