import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ValidationErrors } from '@angular/forms';

import { SharedModule } from '../../shared.module';
import { ErroCampoComponent, campoInvalido } from './erro-campo.component';

describe('ErroCampoComponent', () => {
  let fixture: ComponentFixture<ErroCampoComponent>;
  let erroCampo: ErroCampoComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [SharedModule] });
    fixture = TestBed.createComponent(ErroCampoComponent);
    erroCampo = fixture.componentInstance;
  });

  /** Controle já tocado com o erro informado. */
  function tocadoCom(erros: ValidationErrors | null): FormControl<string> {
    const c = new FormControl('', { nonNullable: true });
    c.setErrors(erros);
    c.markAsTouched();
    return c;
  }
  const mensagemPara = (erros: ValidationErrors) => {
    erroCampo.controle = tocadoCom(erros);
    return erroCampo.mensagem;
  };

  it('não mostra nada antes de a pessoa mexer no campo', () => {
    const c = new FormControl('', { nonNullable: true });
    c.setErrors({ required: true });
    erroCampo.controle = c;
    fixture.detectChanges();

    expect(erroCampo.mensagem).toBe('');
    expect((fixture.nativeElement as HTMLElement).querySelector('.invalid-feedback')).toBeNull();
  });

  it('campo alterado (dirty) já mostra o erro, mesmo sem perder o foco', () => {
    const c = new FormControl('', { nonNullable: true });
    c.setErrors({ required: true });
    c.markAsDirty();
    erroCampo.controle = c;

    expect(erroCampo.mensagem).toBe('Campo obrigatório.');
  });

  it('sem controle ou sem erro, fica vazio', () => {
    expect(erroCampo.mensagem).toBe('');
    erroCampo.controle = tocadoCom(null);
    expect(erroCampo.mensagem).toBe('');
  });

  it('mostra a mensagem abaixo do campo, no padrão do Bootstrap', () => {
    erroCampo.controle = tocadoCom({ required: true });
    fixture.detectChanges();

    const div = (fixture.nativeElement as HTMLElement).querySelector('.invalid-feedback.d-block')!;
    expect(div.textContent).toBe('Campo obrigatório.');
  });

  const casos: [string, ValidationErrors, string][] = [
    ['required', { required: true }, 'Campo obrigatório.'],
    ['minlength', { minlength: { requiredLength: 2, actualLength: 1 } }, 'Use pelo menos 2 caracteres.'],
    ['maxlength', { maxlength: { requiredLength: 40, actualLength: 41 } }, 'Use no máximo 40 caracteres.'],
    ['min', { min: { min: 0, actual: -1 } }, 'O mínimo é 0.'],
    ['max', { max: { max: 100, actual: 101 } }, 'O máximo é 100.'],
    ['codigo', { codigo: true }, 'Use só letras sem acento, números, ponto, hífen e sublinhado.'],
    ['telefone', { telefone: true }, 'Telefone inválido. Informe DDD e número.'],
    ['pattern', { pattern: { requiredPattern: '^x$' } }, 'Formato inválido.'],
    ['desconhecido', { outroErro: true }, 'Valor inválido.'],
  ];
  casos.forEach(([nome, erros, esperado]) => {
    it(`erro ${nome}: "${esperado}"`, () => {
      expect(mensagemPara(erros)).toBe(esperado);
    });
  });

  it('[mensagens] troca o texto de um erro (ex.: o emUso que a tela preenche com a mensagem do BFF)', () => {
    erroCampo.mensagens = { emUso: 'Já existe um produto com esse código.', max: 'O preço máximo é R$ 10,00.' };

    expect(mensagemPara({ emUso: true })).toBe('Já existe um produto com esse código.');
    expect(mensagemPara({ max: { max: 10, actual: 11 } })).toBe('O preço máximo é R$ 10,00.');
    expect(mensagemPara({ required: true })).toBe('Campo obrigatório.');
  });

  describe('campoInvalido', () => {
    it('é verdadeiro só com erro e depois de a pessoa mexer no campo', () => {
      const c = new FormControl('', { nonNullable: true });
      c.setErrors({ required: true });
      expect(campoInvalido(c)).toBeFalse();

      c.markAsTouched();
      expect(campoInvalido(c)).toBeTrue();
    });

    it('campo válido ou ausente não fica vermelho', () => {
      const valido = new FormControl('ok');
      valido.markAsTouched();
      expect(campoInvalido(valido)).toBeFalse();
      expect(campoInvalido(null)).toBeFalse();
      expect(campoInvalido(undefined)).toBeFalse();
    });
  });
});
