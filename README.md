# frontend-template

> ## ⚠ A tela de Produtos é só um EXEMPLO
> Ela existe para mostrar o padrão de lista, formulário e chamada ao BFF. **Projeto novo cria a própria tela e APAGA o
> Produto**: siga [Apagar o exemplo Produto](#apagar-o-exemplo-produto). Não publique um sistema com essa tela.

Base de front dos projetos no padrão RockLead: Angular com NgModule e lazy loading, área pública, login pelo
`servico-autenticacao` e área privada falando só com o BFF do aplicativo (`backend-template`).

```
navegador ──► frontend-template (4400) ──► backend-template, o BFF (3020) ──► servico-template (3030) ──► Postgres
                        └────► servico-autenticacao (3000), só no login e no sair
```

## Tecnologias

| O quê | Versão |
|---|---|
| Angular (NgModule, Reactive Forms, Router) | 18 |
| TypeScript | 5.4 |
| RxJS | 7.8 |
| Bootstrap e Bootstrap Icons | 5.3 e 1.13 |
| Karma + Jasmine | 6.4 e 5.1 |
| Node (build) e nginx (imagem) | 20 e alpine |

Fonte DM Sans (texto e títulos) servida pelo próprio front (`public/fontes`). Visual: ver [Visual, marca e menu](#visual-marca-e-menu).

## Camadas

```
Rotas ─► módulo da feature (lazy, guards) ─► componente (estado da tela, FormGroup)
                                                  │ só services
                                                  ▼
                              service (providedIn: 'root') ── HTTP ──► BFF
                              abre o envelope Retorno<T> (pegarPrimeiro / pegarListaPaginada)
```

```
src/app/
├── core/       carregado uma vez: auth (sessão e guards), http (interceptors e utilitários), models, services, utils
├── shared/     SharedModule: componentes e pipes reutilizáveis
├── layouts/    PublicoLayout (topo e rodapé em _site.scss) e PrivadoLayout (topo escuro e menu lateral)
├── features/
│   ├── publico/   módulo PÚBLICO: home e termos de uso (sem login)
│   ├── auth/      login, login pelo celular e callback
│   └── privado/   módulo PRIVADO (/app, com AutenticacaoGuard); um módulo lazy por assunto
│       └── produto/   EXEMPLO
└── testing/    apoio dos specs e a garantia de cobertura total
```

| Rota | Módulo | Quem acessa |
|---|---|---|
| `/`, `/termos-uso` | PublicoModule | todos |
| `/auth/login`, `/auth/celular`, `/auth/callback` | AuthModule | todos |
| `/app/produtos`, `/app/produtos/novo`, `/app/produtos/:id` | PrivadoModule → ProdutoModule | logado |
| qualquer outra | volta para `/` | |

## Como rodar

```bash
npm install
npm start                        # http://localhost:4400 (precisa do BFF em 3020 e do auth em 3000)
npm run build                    # produção, em dist/frontend-template/browser
npm run build:dev
docker compose up -d --build     # nginx em http://localhost:4400, com os endereços locais
```

Para subir o restante e ter uma conta de teste, veja o README do `backend-template` e do `servico-template`, e
`.claude/docs/login.md`.

## Ambiente

`src/environments/environment.ts` (desenvolvimento) e `environment.prod.ts` (produção):

| Chave | Desenvolvimento | Para que serve |
|---|---|---|
| `apiUrl` | `http://localhost:3020/api` | BFF |
| `apiAuthUrl` | `http://localhost:3000/api` | servico-autenticacao |
| `aplicativoId` | `7d3f1c52-9a4e-4b86-8f0d-2c61e5a7b930` | UUID do aplicativo no auth |
| `redirectAposLogin` | `http://localhost:4400/auth/callback` | volta do login (origem em `REDIRECT_ORIGENS`) |
| `login.celular` | `false` | botão "Entrar pelo celular" |
| `login.contaDeTeste` | `true` (produção: `false`) | botão "Entrar com conta de teste" |

No `localStorage` ficam só `template.token` e `template.posLogin`.

## Testes

**Regra obrigatória: cobertura de pelo menos 90%** em statements, branches, functions e lines, em todo projeto criado
a partir deste template. A trava está em `karma.conf.js` e faz o `npm run test:ci` falhar. Não se baixa a trava nem se
exclui arquivo para passar. Tela nova nasce com testes.

```bash
export CHROME_BIN="/c/Program Files/Google/Chrome/Application/chrome.exe"   # só se o Chrome não estiver no PATH
npm test            # modo watch
npm run test:ci     # uma rodada, com cobertura e trava
```

Relatório: `coverage/frontend-template/index.html`.

`src/app/testing/cobertura-total.spec.ts` importa todos os módulos para que um arquivo sem spec também entre na conta.
**Módulo lazy novo tem que ser acrescentado ali.**

Os testes do Produto são o modelo a copiar para a tela nova, na pasta `features/privado/produto/`: o do **service**
(chamadas e envelope), o da **lista** (filtros na URL, estados, ações) e o do **formulário** (validação, payload, erros
do BFF). Para services, use os apoios de `src/app/testing/http-teste.spec.ts`.

A imagem Docker **não roda os testes** (não há Chrome nela): rode `npm run test:ci` antes de publicar ou no CI.

## Como criar uma tela, um menu ou uma feature

1. Model em `core/models/<assunto>.model.ts`, com os mesmos nomes e `null`s do BFF. Id é sempre `string`.
2. Feature em `features/privado/<assunto>/` com `<assunto>.module.ts` (`RouterModule.forChild`, importa o
   `SharedModule`), `pages/`, `services/` e os specs.
3. Service: único lugar com `HttpClient`, URL a partir de `environment.apiUrl`.
4. Rota lazy em `features/privado/privado.module.ts`.
5. Item em `MENU_PRIVADO` (`layouts/privado-layout/privado-layout.component.ts`): ele alimenta o menu lateral, a gaveta e a barra de
   baixo do celular (ver [Visual, marca e menu](#visual-marca-e-menu)).
6. Módulo novo no `cobertura-total.spec.ts`.
7. Tela pública: acrescente em `features/publico`.

Modelos de tela e peças prontas: `.claude/docs/telas.md`.

## Visual, marca e menu

O visual é o do Mecna: área pública branca com rodapé escuro, login num cartão central e área privada com **topo escuro
e menu lateral** (gaveta e barra de baixo no celular). Os tokens ficam em `src/styles.scss`:

| Token | Valor | Uso |
|---|---|---|
| `--tinta` / `--tinta-hover` | `#18191a` / `#383a3d` | texto, botão primário, item ativo |
| `--suave` | `#595d62` | texto secundário |
| `--linha` | `#e1e2e4` | bordas |
| `--papel` | `#f6f6f7` | fundo da área privada |
| `--fundo-login` | `#f5f5f6` | fundo do login |
| `--rodape` | `#212327` | rodapé |

Vermelho, âmbar e verde são só para estado (erro, aviso, ok).

**Item no menu:** acrescente em `MENU_PRIVADO` (`{ rotulo, rota, icone }`). Todos entram no grupo "Cadastros"; para um
grupo novo, acrescente no `privado-layout.component.html` (há um comentário no lugar) outro
`<p class="lateral-app__grupo">` seguido dos itens dele. A barra de baixo do celular mostra os itens de
`MENU_PRIVADO` e o "Mais": acima de três ou quatro itens, escolha quais ficam nela.

**Marca (projeto novo troca):**

- Símbolo: `public/imagens/logo.svg` e `public/favicon.ico`.
- Nome: procure `Template` nos layouts, no login, na home e nos `title` das rotas (estilo `.marca-nome`).
- Slogan do topo: "Troque pela frase do sistema", em `layouts/privado-layout/privado-layout.component.html`.
- Cor: os tokens acima, as variáveis `--bs-primary*` e `--bs-link*` em `src/styles.scss` e a `theme-color` do
  `src/index.html`.

## Deploy

O `Dockerfile` gera a imagem com nginx (build de produção por padrão) e respeita a variável `PORT` da plataforma (ex.:
Railway). Antes:

1. Troque os endereços marcados com `TROCAR` em `environment.prod.ts`.
2. Cadastre o aplicativo no `servico-autenticacao` (`.claude/docs/login.md`) e libere a origem do front no CORS do BFF.
3. Rode `npm run test:ci`.

## Criar um projeto a partir deste template

Copie a pasta (sem `node_modules`, `dist`, `coverage` e `.angular`) e renomeie:

- [ ] Nome `frontend-template`: `package.json`, `package-lock.json`, `angular.json` (projeto, `outputPath`,
      `buildTarget`), `karma.conf.js` (pasta da cobertura), `Dockerfile` (caminho do `dist`), `docker-compose.yml`
- [ ] `Template`/`TEMPLATE`/`template`: telas, `title` das rotas, `index.html`, `security-headers.conf` e docs
- [ ] Portas: 4400 (`angular.json`, `docker-compose.yml`) e 3020/3000 (`environment.ts`)
- [ ] UUID do aplicativo (`aplicativoId`, nos dois environments)
- [ ] Domínios de produção (`environment.prod.ts`)
- [ ] Prefixo do `localStorage`: `template.` em `core/auth/autenticacao.service.ts` e no spec dele
- [ ] Cor, símbolo, nome, slogan e favicon
- [ ] Textos da home, do rodapé e dos termos de uso
- [ ] Primeira tela do projeto criada e o exemplo Produto apagado (abaixo)

Chaves de API, banco e schema não existem no front: ficam no BFF e no serviço.

## Apagar o exemplo Produto

Faça depois de criar a primeira tela do projeto, copiando o que interessa do exemplo.

**Apagar**

1. `src/app/features/privado/produto/` (pasta inteira: module, service, telas e specs)
2. `src/app/core/models/produto.model.ts`

**Editar**

3. `src/app/features/privado/privado.module.ts`: remova a rota `produtos` e ponha a da sua tela
4. `src/app/layouts/privado-layout/privado-layout.component.ts`: troque o item `Produtos` de `MENU_PRIVADO`
5. `src/app/core/auth/rota-inicial.ts`: aponte `ROTA_INICIAL_PRIVADA` (destino depois do login) para a sua tela e ajuste o comentário
6. `src/app/testing/cobertura-total.spec.ts`: troque o import e o item `ProdutoModule` pelo seu módulo
7. Docs: este README (aviso do topo, rotas, testes e esta seção), `CLAUDE.md`, `.claude/rules/arquitetura.md` e
   `.claude/docs/telas.md`

Nada mais em `core`, `shared` ou `layouts` depende do Produto. `campo-moeda` e `moedaBrl` são genéricos e ficam.
Depois: `npm run build` e `npm run test:ci`.
