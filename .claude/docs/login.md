# Login e sessão

O login é do `servico-autenticacao`; a sessão é do BFF.

## Fluxo

1. `/auth/login` pede `GET {apiAuthUrl}/auth/formas?id=<aplicativoId>` e mostra um botão por forma configurada
   (`google`, `meta` = Facebook, `github`, `microsoft`). Estados: carregando, serviço fora com "Tentar de novo" e
   nenhuma forma configurada.
2. O botão navega para `{apiAuthUrl}/auth?id=&forma=&redirect=<redirectAposLogin>`. O destino fica em
   `template.posLogin` por 15 minutos (só rota interna).
3. `/auth/callback?token=` (ou os parâmetros do provedor, trocados em `POST {apiAuthUrl}/processar-callback`) grava
   `template.token`, chama `POST /autenticacao/logar` no BFF e vai ao destino (padrão: `ROTA_INICIAL_PRIVADA`).
4. `?error=access_denied` mostra que a pessoa cancelou; nada é chamado.
5. Ao abrir o app com token salvo, `GET /autenticacao/logado`. 401 limpa a sessão.
6. 401 numa chamada ao BFF: sai e, em `/app`, leva a `/auth/login?motivo=sessao-expirada`.
7. Sair: `POST /autenticacao/sair` (BFF) e `POST {apiAuthUrl}/sair` (auth); erro em um não impede o outro.

Sessão: `{ usuario: { id, nome, sobrenome, email, foto }, perfis, admin, provedor }`.

## Opções do environment

- `login.celular`: mostra "Entrar pelo celular" (`/auth/celular`: `POST {apiAuthUrl}/celular/codigo` e
  `/celular/entrar`). Ligue só se o auth tiver o envio de código configurado.
- `login.contaDeTeste`: mostra "Entrar com conta de teste", que usa `forma=interno` (e-mail e senha no próprio auth).
  Ligado só em desenvolvimento.

## Teste local

Suba o auth do `backend-template` (`docker-compose.auth.yml`) e o BFF. Conta: `teste@template.test` / `Teste@123`
(existe só no auth local).

## Produção

Cadastre no `servico-autenticacao`: o aplicativo (UUID igual a `aplicativoId`), os perfis, `REDIRECT_ORIGENS` com a
origem do front, a origem no CORS e as credenciais dos provedores que quiser oferecer.
