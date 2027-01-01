/**
 * EXEMPLO de spec de formulário (modelo para copiar): validadores nos limites do Request do BFF, o pedido que sai,
 * criar e atualizar, o erro de negócio mostrado no campo, os estados de carga e as ações da tela. A tela abre pelo
 * roteador de verdade (o id vem da URL); o service e o toast são dublês e o `router.navigate` é espionado.
 */
import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { NEVER, Observable, Subject, of, throwError } from 'rxjs';

import { Produto } from '../../../../../core/models/produto.model';
import { MensagemService } from '../../../../../core/services/mensagem.service';
import { SharedModule } from '../../../../../shared/shared.module';
import { ProdutoService } from '../../services/produto.service';
import { PRECO_MAXIMO, ProdutoFormComponent } from './produto-form.component';

const ID = 'CeDRPWW-qTQ08RG9FgedRA';
const caneca: Produto = {
  id: ID,
  codigo: 'CAN-001',
  nome: 'Caneca',
  descricao: null,
  preco: 39.9,
  situacao: 'ATIVO',
  criadoEm: '2026-12-31T12:00:00.000Z',
  atualizadoEm: '2026-12-31T12:00:00.000Z',
};

/** Erro do BFF no formato `{ dados: [], mensagem, code }`. */
function erroDoBff(status: number, mensagem?: string | string[], code?: string): Observable<never> {
  return throwError(() => new HttpErrorResponse({ status, error: { dados: [], mensagem, code } }));
}

describe('ProdutoFormComponent', () => {
  let produtos: jasmine.SpyObj<ProdutoService>;
  let mensagens: jasmine.SpyObj<MensagemService>;
  let harness: RouterTestingHarness;
  let componente: ProdutoFormComponent;
  let navegar: jasmine.Spy;

  beforeEach(() => {
    produtos = jasmine.createSpyObj<ProdutoService>('ProdutoService', ['obter', 'criar', 'atualizar', 'alterarSituacao', 'excluir']);
    produtos.obter.and.returnValue(of(caneca));
    mensagens = jasmine.createSpyObj<MensagemService>('MensagemService', ['exibir']);
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [ProdutoFormComponent],
      providers: [
        provideRouter([
          { path: 'app/produtos/novo', component: ProdutoFormComponent },
          { path: 'app/produtos/:id', component: ProdutoFormComponent },
        ]),
        { provide: ProdutoService, useValue: produtos },
        { provide: MensagemService, useValue: mensagens },
      ],
    });
  });

  // ---------------------------------------------------------------- apoio

  async function abrir(url: string): Promise<void> {
    harness = await RouterTestingHarness.create();
    componente = await harness.navigateByUrl(url, ProdutoFormComponent);
    navegar = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    harness.detectChanges();
  }
  const abrirNovo = () => abrir('/app/produtos/novo');
  const abrirEdicao = () => abrir(`/app/produtos/${ID}`);

  const tela = () => harness.routeNativeElement as HTMLElement;
  const textoDaTela = () => (tela().textContent ?? '').replace(/\s+/g, ' ');
  const focado = () => document.activeElement?.id;

  function botaoEm(raiz: Element, texto: string): HTMLButtonElement | undefined {
    return Array.from(raiz.querySelectorAll<HTMLButtonElement>('button')).find((b) => (b.textContent ?? '').trim() === texto);
  }
  /** Botão da tela, fora da janela de confirmação. */
  const botao = (texto: string) => botaoEm(tela().querySelector('.wrap')!, texto);
  const botaoDaConfirmacao = (texto: string) => botaoEm(tela().querySelector('app-confirmacao-modal')!, texto);

  function clicar(el: HTMLElement | undefined): void {
    el!.click();
    harness.detectChanges();
  }

  /** Digita num campo como a pessoa faria (dispara o evento `input`). */
  function digitar(seletor: string, valor: string): void {
    const campo = tela().querySelector<HTMLInputElement>(seletor)!;
    campo.value = valor;
    campo.dispatchEvent(new Event('input'));
    harness.detectChanges();
  }

  const salvar = () => clicar(botao('Salvar produto'));
  const erroDoCampo = (id: string) =>
    tela().querySelector(`#${id}`)!.closest('div')!.querySelector('app-erro-campo')!.textContent!.trim();

  const preencherValido = () =>
    componente.form.setValue({ codigo: 'CAN-001', nome: 'Caneca', preco: 39.9, descricao: '' });

  // ---------------------------------------------------------------- validadores

  describe('validadores (os mesmos limites do ProdutoRequest do BFF)', () => {
    beforeEach(() => abrirNovo());

    function errosDoTexto(campo: 'codigo' | 'nome' | 'descricao', valor: string) {
      const controle = componente.form.controls[campo];
      controle.setValue(valor);
      return controle.errors;
    }
    function errosDoPreco(valor: number | null) {
      const controle = componente.form.controls.preco;
      controle.setValue(valor);
      return controle.errors;
    }

    it('código: obrigatório, de 1 a 40 caracteres, sem contar os espaços das pontas', () => {
      expect(errosDoTexto('codigo', '')).toEqual({ required: true });
      expect(errosDoTexto('codigo', '   ')).toEqual({ required: true });
      expect(errosDoTexto('codigo', 'A')).toBeNull();
      expect(errosDoTexto('codigo', 'A'.repeat(40))).toBeNull();
      expect(errosDoTexto('codigo', '  A  ')).toBeNull();
      expect(errosDoTexto('codigo', `  ${'A'.repeat(40)}  `)).toBeNull();
      expect(errosDoTexto('codigo', 'A'.repeat(41))).toEqual({ maxlength: { requiredLength: 40, actualLength: 41 } });
      expect(errosDoTexto('codigo', `  ${'A'.repeat(41)}  `)).toEqual({ maxlength: { requiredLength: 40, actualLength: 41 } });
    });

    it('código: só letras sem acento, números, ponto, sublinhado e hífen', () => {
      expect(errosDoTexto('codigo', 'can.01_a-B')).toBeNull();
      expect(errosDoTexto('codigo', 'CAN 001')).toEqual({ codigo: true });
      expect(errosDoTexto('codigo', 'CAÇ-001')).toEqual({ codigo: true });
      expect(errosDoTexto('codigo', 'CAN/001')).toEqual({ codigo: true });
    });

    it('nome: obrigatório, de 2 a 120 caracteres, sem contar os espaços das pontas', () => {
      expect(errosDoTexto('nome', '')).toEqual({ required: true });
      expect(errosDoTexto('nome', ' A ')).toEqual({ minlength: { requiredLength: 2, actualLength: 1 } });
      expect(errosDoTexto('nome', 'Ab')).toBeNull();
      expect(errosDoTexto('nome', 'N'.repeat(120))).toBeNull();
      expect(errosDoTexto('nome', `  ${'N'.repeat(120)}  `)).toBeNull();
      expect(errosDoTexto('nome', 'N'.repeat(121))).toEqual({ maxlength: { requiredLength: 120, actualLength: 121 } });
    });

    it('o limite de tamanho no HTML só trava a digitação: não vira um segundo validador que conta os espaços', () => {
      const limites = ['codigo', 'nome', 'descricao'].map((id) => tela().querySelector(`#${id}`)!.getAttribute('maxlength'));

      expect(limites).toEqual(['40', '120', '1000']);
      expect(errosDoTexto('codigo', `   ${'A'.repeat(40)}   `)).toBeNull();
    });

    it('preço: obrigatório, de 0 a 9.999.999.999,99', () => {
      expect(errosDoPreco(null)).toEqual({ required: true });
      expect(errosDoPreco(-0.01)).toEqual({ min: { min: 0, actual: -0.01 } });
      expect(errosDoPreco(0)).toBeNull();
      expect(errosDoPreco(PRECO_MAXIMO)).toBeNull();
      expect(errosDoPreco(10000000000)).toEqual({ max: { max: PRECO_MAXIMO, actual: 10000000000 } });
    });

    it('descrição: opcional, até 1.000 caracteres', () => {
      expect(errosDoTexto('descricao', '')).toBeNull();
      expect(errosDoTexto('descricao', 'd'.repeat(1000))).toBeNull();
      expect(errosDoTexto('descricao', `  ${'d'.repeat(1000)}  `)).toBeNull();
      expect(errosDoTexto('descricao', 'd'.repeat(1001))).toEqual({ maxlength: { requiredLength: 1000, actualLength: 1001 } });
    });
  });

  // ---------------------------------------------------------------- cadastro

  describe('cadastro (/app/produtos/novo)', () => {
    beforeEach(() => abrirNovo());

    it('abre pronto, sem buscar nada no BFF, com o título "Novo produto" e sem as ações de edição', () => {
      expect(produtos.obter).not.toHaveBeenCalled();
      expect(componente.novo).toBeTrue();
      expect(tela().querySelector('h1')!.textContent).toContain('Novo produto');
      expect(botao('Inativar produto')).toBeUndefined();
      expect(botao('Ativar produto')).toBeUndefined();
      expect(botao('Excluir produto')).toBeUndefined();
    });

    it('salvar vazio não envia: marca os campos, mostra os erros e põe o foco no primeiro que falta', () => {
      salvar();

      expect(produtos.criar).not.toHaveBeenCalled();
      expect(componente.form.controls.codigo.touched).toBeTrue();
      expect(erroDoCampo('codigo')).toBe('Campo obrigatório.');
      expect(erroDoCampo('nome')).toBe('Campo obrigatório.');
      expect(focado()).toBe('codigo');
    });

    it('com só o preço faltando, o foco vai para o campo de preço', () => {
      componente.form.patchValue({ codigo: 'CAN-001', nome: 'Caneca' });

      salvar();

      expect(focado()).toBe('preco');
    });

    it('envia o pedido com os textos aparados e a descrição vazia como null (sem situação)', () => {
      produtos.criar.and.returnValue(of(caneca));
      componente.form.setValue({ codigo: '  can-001 ', nome: '  Caneca azul ', preco: 39.9, descricao: '   ' });

      salvar();

      expect(produtos.criar).toHaveBeenCalledOnceWith({ codigo: 'can-001', nome: 'Caneca azul', preco: 39.9, descricao: null });
    });

    it('envia a descrição aparada quando ela tem texto', () => {
      produtos.criar.and.returnValue(of(caneca));
      preencherValido();
      componente.form.controls.descricao.setValue('  Porcelana, 300 ml.  ');

      salvar();

      expect(produtos.criar.calls.mostRecent().args[0].descricao).toBe('Porcelana, 300 ml.');
    });

    it('depois de criar, avisa e vai para a tela do produto criado, trocando o endereço atual', () => {
      produtos.criar.and.returnValue(of(caneca));
      preencherValido();

      salvar();

      expect(mensagens.exibir).toHaveBeenCalledOnceWith('Produto cadastrado.', 'success');
      expect(navegar).toHaveBeenCalledOnceWith(['/app/produtos', ID], { replaceUrl: true });
      expect(produtos.atualizar).not.toHaveBeenCalled();
    });

    it('não envia duas vezes enquanto o primeiro salvar está em andamento', () => {
      produtos.criar.and.returnValue(new Subject<Produto>());
      preencherValido();

      salvar();
      componente.salvar();
      harness.detectChanges();

      expect(produtos.criar).toHaveBeenCalledTimes(1);
      expect(botao('Salvar produto')!.disabled).toBeTrue();
    });

    it('a prévia acompanha o que a pessoa digita (código em maiúsculas, preço em reais)', () => {
      digitar('#codigo', 'can-001');
      digitar('#nome', '  Caneca  ');
      digitar('#preco', '3990');

      expect(componente.form.controls.preco.value).toBe(39.9);
      expect(tela().querySelector('.previa__codigo')!.textContent!.trim()).toBe('CAN-001');
      expect(tela().querySelector('.previa__nome')!.textContent!.trim()).toBe('Caneca');
      expect(tela().querySelector('.previa__preco')!.textContent!.replace(/\s/g, ' ').trim()).toBe('R$ 39,90');
    });

    it('as ações de edição não rodam sem id (proteção do cadastro)', () => {
      componente.ativar();
      componente.confirmacao = 'excluir';
      componente.executarConfirmacao();
      componente.carregar();

      expect(produtos.alterarSituacao).not.toHaveBeenCalled();
      expect(produtos.excluir).not.toHaveBeenCalled();
      expect(produtos.obter).not.toHaveBeenCalled();
    });
  });

  // ---------------------------------------------------------------- erros ao salvar

  describe('erros ao salvar', () => {
    beforeEach(() => abrirNovo());

    it('PRODUTO_CODIGO_EM_USO aparece no campo código (não no aviso geral) e o foco vai para ele', () => {
      produtos.criar.and.returnValue(erroDoBff(409, 'Já existe um produto com esse código.', 'PRODUTO_CODIGO_EM_USO'));
      preencherValido();

      salvar();

      expect(componente.form.controls.codigo.hasError('emUso')).toBeTrue();
      expect(erroDoCampo('codigo')).toBe('Já existe um produto com esse código.');
      expect(focado()).toBe('codigo');
      expect(tela().querySelector('.alert-danger')).toBeNull();
      expect(componente.salvando).toBeFalse();
    });

    it('o erro de código em uso some quando a pessoa muda o código', () => {
      produtos.criar.and.returnValue(erroDoBff(409, 'Já existe um produto com esse código.', 'PRODUTO_CODIGO_EM_USO'));
      preencherValido();
      salvar();

      digitar('#codigo', 'CAN-002');

      expect(componente.form.controls.codigo.errors).toBeNull();
      expect(erroDoCampo('codigo')).toBe('');
    });

    it('outro erro aparece no aviso do topo, que a pessoa pode fechar', () => {
      produtos.criar.and.returnValue(erroDoBff(400, ['preco deve ter no máximo 2 casas.', 'nome é obrigatório.']));
      preencherValido();

      salvar();

      const aviso = tela().querySelector('.alert-danger')!;
      expect(aviso.textContent).toContain('preco deve ter no máximo 2 casas. nome é obrigatório.');
      expect(mensagens.exibir).not.toHaveBeenCalled();

      clicar(aviso.querySelector<HTMLButtonElement>('.btn-close')!);

      expect(componente.erro).toBeNull();
      expect(tela().querySelector('.alert-danger')).toBeNull();
    });
  });

  // ---------------------------------------------------------------- edição

  describe('edição (/app/produtos/:id)', () => {
    it('busca o produto pelo id da URL, como texto, e preenche o formulário (descrição null vira vazio)', async () => {
      await abrirEdicao();

      expect(produtos.obter).toHaveBeenCalledOnceWith(ID);
      expect(componente.form.getRawValue()).toEqual({ codigo: 'CAN-001', nome: 'Caneca', preco: 39.9, descricao: '' });
      expect(tela().querySelector('h1')!.textContent).toContain('Dados do produto');
      expect(tela().querySelector('[selo]')!.textContent!.trim()).toBe('Ativo');
    });

    it('salvar atualiza, avisa e fica na tela com os dados devolvidos pelo BFF', async () => {
      await abrirEdicao();
      produtos.atualizar.and.returnValue(of({ ...caneca, codigo: 'CAN-009', nome: 'Caneca grande' }));
      componente.form.patchValue({ codigo: 'can-009 ', nome: 'Caneca grande' });

      salvar();

      expect(produtos.atualizar).toHaveBeenCalledOnceWith(ID, { codigo: 'can-009', nome: 'Caneca grande', preco: 39.9, descricao: null });
      expect(produtos.criar).not.toHaveBeenCalled();
      expect(mensagens.exibir).toHaveBeenCalledOnceWith('Produto atualizado.', 'success');
      expect(navegar).not.toHaveBeenCalled();
      expect(componente.form.controls.codigo.value).toBe('CAN-009');
      expect(componente.form.pristine).toBeTrue();
    });

    it('produto ativo mostra "Inativar produto" e "Excluir produto"; inativo mostra "Ativar produto"', async () => {
      await abrirEdicao();
      expect(botao('Inativar produto')).toBeDefined();
      expect(botao('Excluir produto')).toBeDefined();
      expect(botao('Ativar produto')).toBeUndefined();

      produtos.obter.and.returnValue(of({ ...caneca, situacao: 'INATIVO' }));
      componente.carregar();
      harness.detectChanges();

      expect(botao('Ativar produto')).toBeDefined();
      expect(botao('Inativar produto')).toBeUndefined();
    });
  });

  // ---------------------------------------------------------------- carga

  describe('carga do produto', () => {
    it('carregando: mostra o indicador e ainda não mostra o formulário', async () => {
      produtos.obter.and.returnValue(NEVER);
      await abrirEdicao();

      expect(componente.estado).toBe('carregando');
      expect(tela().querySelector('.spinner-border')).not.toBeNull();
      expect(tela().querySelector('form')).toBeNull();
    });

    it('404: "Produto não encontrado", com o link de volta à lista', async () => {
      produtos.obter.and.returnValue(erroDoBff(404, 'Produto não encontrado.', 'PRODUTO_NAO_ENCONTRADO'));
      await abrirEdicao();

      expect(componente.estado).toBe('nao-encontrado');
      expect(textoDaTela()).toContain('Produto não encontrado');
      expect(textoDaTela()).toContain('Voltar à lista');
    });

    it('ID_INVALIDO (id adulterado na URL) também é "Produto não encontrado"', async () => {
      produtos.obter.and.returnValue(erroDoBff(400, 'Identificador inválido.', 'ID_INVALIDO'));
      await abrir('/app/produtos/123');

      expect(produtos.obter).toHaveBeenCalledOnceWith('123');
      expect(componente.estado).toBe('nao-encontrado');
    });

    it('503: "serviço indisponível" com a mensagem do BFF', async () => {
      produtos.obter.and.returnValue(erroDoBff(503, 'O serviço de produtos não respondeu.', 'SERVICO_TEMPLATE_INDISPONIVEL'));
      await abrirEdicao();

      expect(componente.estado).toBe('fora');
      expect(textoDaTela()).toContain('O serviço de produtos está indisponível');
      expect(textoDaTela()).toContain('O serviço de produtos não respondeu.');
    });

    it('outro erro: texto padrão e "Tentar de novo" carrega outra vez', async () => {
      produtos.obter.and.returnValue(erroDoBff(500));
      await abrirEdicao();

      expect(componente.estado).toBe('erro');
      expect(textoDaTela()).toContain('Não deu para carregar o produto');
      expect(textoDaTela()).toContain('Não foi possível carregar o produto.');

      produtos.obter.and.returnValue(of(caneca));
      clicar(botao('Tentar de novo'));

      expect(produtos.obter).toHaveBeenCalledTimes(2);
      expect(componente.estado).toBe('pronto');
    });
  });

  // ---------------------------------------------------------------- ações da edição

  describe('ativar, inativar e excluir', () => {
    it('ativar muda só a situação: o que foi digitado e não salvo continua no formulário', async () => {
      produtos.obter.and.returnValue(of({ ...caneca, situacao: 'INATIVO' }));
      produtos.alterarSituacao.and.returnValue(of(caneca));
      await abrirEdicao();
      digitar('#nome', 'Caneca nova');

      clicar(botao('Ativar produto'));

      expect(produtos.alterarSituacao).toHaveBeenCalledOnceWith(ID, 'ATIVO');
      expect(mensagens.exibir).toHaveBeenCalledOnceWith('Produto ativado.', 'success');
      expect(tela().querySelector('[selo]')!.textContent!.trim()).toBe('Ativo');
      expect(componente.form.controls.nome.value).toBe('Caneca nova');
    });

    it('inativar pede confirmação e só chama o BFF ao confirmar', async () => {
      produtos.alterarSituacao.and.returnValue(of({ ...caneca, situacao: 'INATIVO' }));
      await abrirEdicao();

      clicar(botao('Inativar produto'));
      expect(textoDaTela()).toContain('«Caneca» deixa de estar ativo.');
      expect(produtos.alterarSituacao).not.toHaveBeenCalled();

      clicar(botaoDaConfirmacao('Inativar produto'));

      expect(produtos.alterarSituacao).toHaveBeenCalledOnceWith(ID, 'INATIVO');
      expect(mensagens.exibir).toHaveBeenCalledOnceWith('Produto inativado.', 'success');
      expect(tela().querySelector('app-confirmacao-modal')).toBeNull();
      expect(tela().querySelector('[selo]')!.textContent!.trim()).toBe('Inativo');
    });

    it('"Cancelar" na confirmação fecha sem chamar o BFF', async () => {
      await abrirEdicao();
      clicar(botao('Excluir produto'));

      clicar(botaoDaConfirmacao('Cancelar'));

      expect(tela().querySelector('app-confirmacao-modal')).toBeNull();
      expect(produtos.excluir).not.toHaveBeenCalled();
    });

    it('excluir pede confirmação, exclui, avisa e volta para a lista', async () => {
      produtos.excluir.and.returnValue(of(undefined));
      await abrirEdicao();

      clicar(botao('Excluir produto'));
      expect(textoDaTela()).toContain('«Caneca» será excluído e sai das listas.');
      clicar(botaoDaConfirmacao('Excluir produto'));

      expect(produtos.excluir).toHaveBeenCalledOnceWith(ID);
      expect(mensagens.exibir).toHaveBeenCalledOnceWith('Produto excluído.', 'success');
      expect(navegar).toHaveBeenCalledOnceWith(['/app/produtos']);
    });

    it('erro ao excluir fecha a confirmação, mostra o aviso e fica na tela', async () => {
      produtos.excluir.and.returnValue(erroDoBff(500, 'Não foi possível excluir agora.'));
      await abrirEdicao();

      clicar(botao('Excluir produto'));
      clicar(botaoDaConfirmacao('Excluir produto'));

      expect(tela().querySelector('app-confirmacao-modal')).toBeNull();
      expect(tela().querySelector('.alert-danger')!.textContent).toContain('Não foi possível excluir agora.');
      expect(navegar).not.toHaveBeenCalled();
      expect(componente.salvando).toBeFalse();
    });

    it('erro ao mudar a situação fecha a confirmação e mostra o aviso', async () => {
      produtos.alterarSituacao.and.returnValue(erroDoBff(404, 'Produto não encontrado.', 'PRODUTO_NAO_ENCONTRADO'));
      await abrirEdicao();

      clicar(botao('Inativar produto'));
      clicar(botaoDaConfirmacao('Inativar produto'));

      expect(tela().querySelector('app-confirmacao-modal')).toBeNull();
      expect(tela().querySelector('.alert-danger')!.textContent).toContain('Produto não encontrado.');
      expect(mensagens.exibir).not.toHaveBeenCalled();
    });

    it('enquanto uma ação está em andamento, outra não é disparada', async () => {
      produtos.alterarSituacao.and.returnValue(new Subject<Produto>());
      await abrirEdicao();

      componente.confirmacao = 'inativar';
      componente.executarConfirmacao();
      componente.ativar();
      componente.confirmacao = 'excluir';
      componente.executarConfirmacao();

      expect(produtos.alterarSituacao).toHaveBeenCalledTimes(1);
      expect(produtos.excluir).not.toHaveBeenCalled();
    });

    it('confirmar sem confirmação aberta não faz nada', async () => {
      await abrirEdicao();

      componente.executarConfirmacao();

      expect(produtos.alterarSituacao).not.toHaveBeenCalled();
      expect(produtos.excluir).not.toHaveBeenCalled();
    });
  });

  // ---------------------------------------------------------------- o que falta

  describe('lista "O que falta"', () => {
    beforeEach(() => abrirNovo());

    const itens = () => Array.from(tela().querySelectorAll<HTMLLIElement>('.checklist li'));

    it('no cadastro vazio, código, nome e preço faltam (a descrição é opcional e não aparece)', () => {
      expect(componente.pendencias).toEqual([
        { campo: 'codigo', rotulo: 'Código', ok: false },
        { campo: 'nome', rotulo: 'Nome', ok: false },
        { campo: 'preco', rotulo: 'Preço', ok: false },
      ]);
      expect(itens().length).toBe(3);
    });

    it('descrição acima de 1.000 caracteres entra na lista como pendência', () => {
      preencherValido();
      componente.form.controls.descricao.setValue('d'.repeat(1001));

      expect(componente.pendencias.find((p) => p.campo === 'descricao')).toEqual({
        campo: 'descricao',
        rotulo: 'Descrição até 1.000 caracteres',
        ok: false,
      });
    });

    it('tudo certo: todos os itens marcados e nenhum botão "Preencher"', () => {
      preencherValido();
      harness.detectChanges();

      expect(componente.pendencias.every((p) => p.ok)).toBeTrue();
      expect(itens().every((li) => li.classList.contains('sim'))).toBeTrue();
      expect(tela().querySelector('.checklist button')).toBeNull();
    });

    it('"Preencher" põe o foco no campo que falta', () => {
      const itemNome = itens().find((li) => li.textContent!.includes('Nome'))!;

      clicar(itemNome.querySelector('button')!);

      expect(focado()).toBe('nome');
    });
  });
});
