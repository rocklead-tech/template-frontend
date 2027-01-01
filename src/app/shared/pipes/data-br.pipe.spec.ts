import { DataBrPipe } from './data-br.pipe';

describe('DataBrPipe', () => {
  const pipe = new DataBrPipe();

  describe('data de calendario (YYYY-MM-DD)', () => {
    it('mostra o mesmo dia, sem deslocar pelo fuso', () => {
      ['America/Sao_Paulo', 'Pacific/Kiritimati', 'Pacific/Pago_Pago', 'UTC'].forEach((fuso) =>
        expect(pipe.transform('2026-11-25', 'curta', fuso)).withContext(fuso).toBe('25/11/2026'),
      );
    });

    it('formato completo traz o mes por extenso', () => {
      expect(pipe.transform('2026-11-25', 'completa')).toBe('25 de novembro de 2026');
    });
  });

  describe('instante ISO', () => {
    it('converte para o fuso informado', () => {
      // 02:30 UTC de 25/11 ainda e 24/11 no Brasil (UTC-3).
      expect(pipe.transform('2026-11-25T02:30:00.000Z', 'curta', 'America/Sao_Paulo')).toBe('24/11/2026');
      expect(pipe.transform('2026-11-25T02:30:00.000Z', 'curta', 'UTC')).toBe('25/11/2026');
    });

    it('formata data e hora', () => {
      expect(pipe.transform('2026-11-25T15:45:00.000Z', 'data-hora', 'America/Sao_Paulo')).toContain('25/11/2026');
      expect(pipe.transform('2026-11-25T15:45:00.000Z', 'data-hora', 'America/Sao_Paulo')).toContain('12:45');
      expect(pipe.transform('2026-11-25T15:45:00.000Z', 'hora', 'America/Sao_Paulo')).toBe('12:45');
    });

    it('aceita Date', () => {
      expect(pipe.transform(new Date(Date.UTC(2026, 0, 5, 12)), 'curta', 'UTC')).toBe('05/01/2026');
    });
  });

  describe('valores ausentes ou invalidos', () => {
    it('devolve travessao para vazio', () => {
      expect(pipe.transform(null)).toBe('—');
      expect(pipe.transform(undefined)).toBe('—');
      expect(pipe.transform('')).toBe('—');
    });

    it('devolve travessao para texto que nao e data', () => {
      expect(pipe.transform('isso nao e data')).toBe('—');
    });
  });
});
