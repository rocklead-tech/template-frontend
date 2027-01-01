# Telas

Visual do Mecna. Tokens em `src/styles.scss` (`--tinta`, `--suave`, `--linha`, `--papel`, `--fundo-login`, `--rodape`),
fonte DM Sans.

## Layouts

| Layout | Estrutura | Usado em |
|---|---|---|
| PublicoLayout | topo branco (marca, Início / Como funciona / Termos de uso, "Entrar" ou avatar com Painel e Sair), rodapé escuro no PC, barra de baixo no celular | home e termos |
| (sem layout) | cartão central sobre `--fundo-login` | `/auth/*` |
| PrivadoLayout | topo escuro (marca, slogan, nome, papel, Sair), menu lateral de 230px, conteúdo em `--papel`, sem rodapé | `/app/**` |

No celular o menu lateral vira gaveta (hambúrguer ou "Mais"; fecha ao tocar fora, no item ou com Esc) e há a barra de
baixo.

**Item no menu:** `MENU_PRIVADO` em `privado-layout.component.ts`; grupo novo no `.html` do layout, no lugar comentado.
O símbolo (`public/imagens/logo.svg`), o nome e o slogan (no `privado-layout.component.html`) são do projeto novo.

## Telas

| Rota | Componente | O que faz |
|---|---|---|
| `/` | PaginaHomeComponent | hero, 3 pilares, chamada. Textos modelo |
| `/termos-uso` | PaginaTermosUsoComponent | **texto modelo**, trocar antes de publicar |
| `/auth/*` | ver `login.md` | |
| `/app/produtos` (EXEMPLO) | ListaProdutosComponent | total em chip, filtros em cartão (busca e situação na URL), tabela (cartões abaixo de 992px), paginação, editar, ativar, inativar e excluir |
| `/app/produtos/novo` e `/:id` (EXEMPLO) | ProdutoFormComponent | seções "Dados do produto" e "Preço e situação"; prévia e "o que falta" ao lado (abaixo, em telas menores); Cancelar e Salvar no rodapé do formulário |

Depois de cadastrar, a tela vai para os dados do item criado. Sair do formulário com alterações não salvas não pede
confirmação.

## Peças prontas

| Peça | Para que |
|---|---|
| `app-cabecalho-pagina` | faixa escura: ícone, trilha (`trilha`, `pai`), título, frase, selo (`[selo]`), chips (`[info]`), "voltar" e ações (primário branco) |
| `app-campo-moeda` | dinheiro em formulário (`idCampo`, `invalido`) |
| `app-erro-campo` + `campoInvalido` | erro abaixo do campo |
| `app-confirmacao-modal` | confirmar o que não tem volta ou tira do ar |
| `app-mensagem-alerta` e `MensagemService` | erro na tela e toast |
| pipes `dataBr`, `moedaBrl` | data e dinheiro |
| classes `.cartao`, `.estado`, `.pilula.ativa/.neutra/.ok/.atencao/.erro` | em `styles.scss` |
| validadores `textoAparado`, `codigoSimples`, `telefone` | `core/utils/validadores.ts` |
