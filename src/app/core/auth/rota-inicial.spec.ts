import { ROTA_INICIAL_PRIVADA } from './rota-inicial';

describe('ROTA_INICIAL_PRIVADA', () => {
  it('é uma rota absoluta dentro da área logada (/app)', () => {
    expect(ROTA_INICIAL_PRIVADA).toMatch(/^\/app\/[^/]+/);
  });
});
