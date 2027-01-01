/**
 * A cobertura do karma só enxerga o que os specs importam: um arquivo sem spec ficaria fora da conta e a trava de 90%
 * passaria por engano. Importar o AppModule e TODOS os módulos lazy põe a aplicação inteira no relatório.
 * Criou um módulo lazy novo? Importe-o aqui.
 */
import { AppModule } from '../app.module';
import { AuthModule } from '../features/auth/auth.module';
import { PrivadoModule } from '../features/privado/privado.module';
// EXEMPLO: apague a linha (e o item da lista) junto com a feature produto.
import { ProdutoModule } from '../features/privado/produto/produto.module';
import { PublicoModule } from '../features/publico/publico.module';

describe('cobertura total', () => {
  it('carrega todos os modulos da aplicacao', () => {
    const modulos = [AppModule, AuthModule, PublicoModule, PrivadoModule, ProdutoModule];
    modulos.forEach((modulo) => expect(modulo).toBeDefined());
  });
});
