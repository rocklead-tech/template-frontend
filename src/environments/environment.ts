/** Ambiente de desenvolvimento (ng serve, build:dev e o docker-compose). */
export const environment = {
  production: false,
  /** BFF do aplicativo (backend-template). */
  apiUrl: 'http://localhost:3020/api',
  /** servico-autenticacao: usado só no login e no sair. */
  apiAuthUrl: 'http://localhost:3000/api',
  /** UUID do aplicativo no servico-autenticacao. Troque ao criar um projeto. */
  aplicativoId: '7d3f1c52-9a4e-4b86-8f0d-2c61e5a7b930',
  /** A origem precisa estar em REDIRECT_ORIGENS do aplicativo no servico-autenticacao. */
  redirectAposLogin: 'http://localhost:4400/auth/callback',
  login: {
    /** Mostra "Entrar pelo celular" (exige o envio de código configurado no servico-autenticacao). */
    celular: false,
    /** Mostra "Entrar com conta de teste" (login interno do servico-autenticacao local). Nunca em produção. */
    contaDeTeste: true,
  },
};
