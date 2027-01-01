/** Forma de entrar configurada para o aplicativo (`GET {apiAuthUrl}/auth/formas?id=`, resposta sem envelope). */
export interface FormaLogin {
  /** `google`, `meta`, `github`, `microsoft`... */
  id: string;
  nome: string;
  ativo: boolean;
}

export interface FormasLoginResposta {
  formas: FormaLogin[];
}
