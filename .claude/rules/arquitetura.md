# O que é deste front

O comum está na skill `arquitetura-frontend`; aqui só o específico.

## Exemplo Produto
`features/privado/produto` e `core/models/produto.model.ts` são **exemplo**: copie o padrão e apague no projeto real.
Nada genérico pode importar algo de Produto. Os pontos de contato permitidos: a rota em `privado.module.ts`,
`MENU_PRIVADO`, `ROTA_INICIAL_PRIVADA` e `testing/cobertura-total.spec.ts`.

## Testes (obrigatório)
- Cobertura de pelo menos 90% nas quatro medidas; a trava nunca baixa e não se exclui arquivo.
- Tela, service, guard, pipe ou utilitário novo nasce com spec.
- Módulo lazy novo entra em `testing/cobertura-total.spec.ts`.

## Chamadas e erros
- Interceptors, na ordem: carregamento global (toda gravação mostra "Aguarde, processando..."), token (só para
  `environment.apiUrl`) e erro (401 do BFF sai e, em `/app`, leva ao login; 0 e 5xx viram toast).
- Tela que mostra o próprio erro pede `SEM_AVISO_DE_ERRO`; chamada de fundo, também `SEM_CARREGAMENTO_GLOBAL`.
- Mensagem ao usuário: `mensagemDoErro(erro)`; regra por `codigoDoErro(erro)`; 503 é "serviço indisponível".

## Telas
- Visual do Mecna (tokens em `src/styles.scss`, ver README, "Visual, marca e menu"): topo escuro e menu lateral.
- Toda tela privada começa com `app-cabecalho-pagina` (`trilha`, `icone`) e tem os estados carregando, vazio, erro e serviço fora.
- Filtros de lista ficam na URL (query params).
- Datas pelo pipe `dataBr`; dinheiro pelo `moedaBrl` e pelo `app-campo-moeda`.
- Cor só pelos tokens (`--tinta`, `--suave`, `--linha`, `--papel`); verde, âmbar e vermelho são só de estado.
- Celular (390x844) sem rolagem lateral, toque de 44px ou mais, campos com 16px.

## Guards
`AutenticacaoGuard` protege `/app`. `AdminGuard` está pronto em `core/auth` e não é usado por nenhuma rota: quem garante
o papel é sempre o BFF.
