/** Ambiente de produção. TROQUE os endereços marcados antes do primeiro deploy. */
export const environment = {
  production: true,
  /** TROCAR: endereço público do BFF. */
  apiUrl: 'https://api.exemplo.com.br/api',
  /** servico-autenticacao de produção. */
  apiAuthUrl: 'https://sso.rocklead.tech/api',
  /** TROCAR: UUID do aplicativo cadastrado no servico-autenticacao de produção. */
  aplicativoId: '7d3f1c52-9a4e-4b86-8f0d-2c61e5a7b930',
  /** TROCAR: endereço público do front (a origem precisa estar em REDIRECT_ORIGENS). */
  redirectAposLogin: 'https://exemplo.com.br/auth/callback',
  login: {
    celular: false,
    contaDeTeste: false,
  },
};
