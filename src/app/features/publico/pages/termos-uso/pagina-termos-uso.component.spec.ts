import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';

import { SharedModule } from '../../../../shared/shared.module';
import { PaginaTermosUsoComponent } from './pagina-termos-uso.component';

describe('PaginaTermosUsoComponent', () => {
  it('mostra os termos de uso com o aviso de texto modelo', () => {
    TestBed.configureTestingModule({ imports: [RouterTestingModule, SharedModule], declarations: [PaginaTermosUsoComponent] });
    const fixture = TestBed.createComponent(PaginaTermosUsoComponent);
    fixture.detectChanges();

    const tela = fixture.nativeElement as HTMLElement;
    expect(tela.querySelector('h1')!.textContent).toBe('Termos de uso');
    // O aviso de texto modelo fica até o projeto trocar pelo texto aprovado.
    expect(tela.textContent).toContain('TEXTO MODELO');
  });
});
