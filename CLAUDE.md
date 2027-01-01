# frontend-template

Front base dos projetos no padrão RockLead. Fala só com o BFF (`backend-template`, 3020) e, no login e no sair, com o
`servico-autenticacao` (3000).

**Arquitetura (OBRIGATÓRIA):** skill `arquitetura-frontend` do kit rocklead-sdd, o visual da skill `ux-padrao` e
`.claude/rules/arquitetura.md` (o que é deste projeto). Visão geral, rotas e passo a passo: `README.md`.

## Regras obrigatórias

- **Produtos é EXEMPLO.** Projeto novo cria a própria tela e apaga o Produto (README, "Apagar o exemplo Produto").
  `core`, `shared` e `layouts` não podem depender dele além do item de `MENU_PRIVADO` e de `ROTA_INICIAL_PRIVADA`.
- **Testes: cobertura mínima de 90%** (statements, branches, functions, lines). Tela nova nasce com testes; a trava do
  `karma.conf.js` nunca baixa e nenhum arquivo é excluído para passar.
- NgModule com lazy loading, sem componente standalone. Reactive Forms, nunca `ngModel`.
- HTTP só em service. Id do BFF é `string` opaca: nunca converter nem mostrar.
- O tenant e o usuário nunca vão no request: a sessão é do BFF.

## Comandos

```bash
npm start            # 4400
npm run build
npm run build:dev
npm run test:ci      # CHROME_BIN="/c/Program Files/Google/Chrome/Application/chrome.exe" se precisar
```

## Documentação

| Arquivo | Quando ler |
|---|---|
| `.claude/rules/arquitetura.md` | sempre |
| `.claude/docs/telas.md` | antes de criar ou mudar tela |
| `.claude/docs/login.md` | antes de mexer em login, sessão ou guards |
