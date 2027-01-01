import {
  dataCalendarioParaDate,
  dataIso,
  diaDaSemana,
  ehDataCalendario,
  fusoDoAparelho,
  fusoExibicao,
  horaIso,
  hoje,
  inicioDoMes,
  instanteParaLocal,
  localParaInstante,
  somarDiasIso,
  tempoRelativo,
} from './data.util';

describe('data.util', () => {
  describe('ehDataCalendario', () => {
    it('so aceita texto no formato YYYY-MM-DD', () => {
      expect(ehDataCalendario('2026-11-25')).toBeTrue();
      expect(ehDataCalendario('2026-11-25T10:00:00Z')).toBeFalse();
      expect(ehDataCalendario('25/11/2026')).toBeFalse();
      expect(ehDataCalendario(20261125)).toBeFalse();
      expect(ehDataCalendario(null)).toBeFalse();
    });
  });

  describe('dataIso e horaIso (fuso explicito)', () => {
    const instante = new Date('2026-11-25T02:30:00.000Z');

    it('o mesmo instante cai em dias diferentes conforme o fuso', () => {
      expect(dataIso(instante, 'America/Sao_Paulo')).toBe('2026-11-24');
      expect(dataIso(instante, 'UTC')).toBe('2026-11-25');
      expect(dataIso(instante, 'Pacific/Kiritimati')).toBe('2026-11-25');
    });

    it('horaIso devolve HH:mm no fuso', () => {
      expect(horaIso(instante, 'America/Sao_Paulo')).toBe('23:30');
      expect(horaIso(instante, 'UTC')).toBe('02:30');
    });

    it('meia-noite e 00:00, nao 24:00', () => {
      expect(horaIso(new Date('2026-11-25T00:00:00.000Z'), 'UTC')).toBe('00:00');
    });
  });

  describe('fuso do aparelho', () => {
    it('fusoExibicao e o do aparelho e e um fuso valido', () => {
      expect(fusoExibicao()).toBe(fusoDoAparelho());
      expect(() => new Intl.DateTimeFormat('pt-BR', { timeZone: fusoDoAparelho() })).not.toThrow();
    });

    it('hoje e inicioDoMes tem o formato de data de calendario', () => {
      expect(ehDataCalendario(hoje())).toBeTrue();
      expect(inicioDoMes()).toMatch(/^\d{4}-\d{2}-01$/);
      expect(inicioDoMes().slice(0, 7)).toBe(hoje().slice(0, 7));
    });
  });

  describe('data de calendario (sem fuso)', () => {
    it('somarDiasIso atravessa mes e ano', () => {
      expect(somarDiasIso('2026-11-30', 1)).toBe('2026-12-01');
      expect(somarDiasIso('2026-12-31', 1)).toBe('2027-01-01');
      expect(somarDiasIso('2026-03-01', -1)).toBe('2026-02-28');
      expect(somarDiasIso('2028-02-28', 1)).toBe('2028-02-29');
    });

    it('diaDaSemana: 0 e domingo', () => {
      expect(diaDaSemana('2026-11-22')).toBe(0);
      expect(diaDaSemana('2026-11-25')).toBe(3);
    });

    it('dataCalendarioParaDate cai ao meio-dia UTC (nunca desloca o dia)', () => {
      const d = dataCalendarioParaDate('2026-11-25');
      expect(d.toISOString()).toBe('2026-11-25T12:00:00.000Z');
    });
  });
});

describe('data.util: tempoRelativo e datetime-local', () => {
  // "agora" e os instantes sao montados na hora do aparelho, para valer em qualquer fuso.
  const agora = new Date(2026, 11, 10, 12, 0, 0);
  const antes = (dias: number, hora: number, minuto = 0) => new Date(2026, 11, 10 - dias, hora, minuto, 0).toISOString();

  describe('tempoRelativo', () => {
    it('menos de 1 minuto, e instante no futuro, valem "agora"', () => {
      expect(tempoRelativo(new Date(agora.getTime() - 30_000).toISOString(), agora)).toBe('agora');
      expect(tempoRelativo(new Date(agora.getTime() + 3_600_000).toISOString(), agora)).toBe('agora');
    });

    it('de 1 a 59 minutos mostra "ha N min"', () => {
      expect(tempoRelativo(antes(0, 11, 55), agora)).toBe('há 5 min');
      expect(tempoRelativo(antes(0, 11, 1), agora)).toBe('há 59 min');
    });

    it('no mesmo dia, a partir de 1 hora, mostra "ha N h"', () => {
      expect(tempoRelativo(antes(0, 11, 0), agora)).toBe('há 1 h');
      expect(tempoRelativo(antes(0, 9, 0), agora)).toBe('há 3 h');
    });

    it('o dia anterior vira "ontem", mesmo com menos de 24 horas', () => {
      expect(tempoRelativo(antes(1, 23, 0), agora)).toBe('ontem');
      expect(tempoRelativo(antes(1, 8, 0), agora)).toBe('ontem');
    });

    it('de 2 a 30 dias mostra "ha N dias"; acima disso, a data dd/mm/aaaa', () => {
      expect(tempoRelativo(antes(4, 10), agora)).toBe('há 4 dias');
      expect(tempoRelativo(antes(30, 10), agora)).toBe('há 30 dias');
      expect(tempoRelativo(antes(31, 10), agora)).toBe('09/11/2026');
    });

    it('instante invalido devolve texto vazio', () => {
      expect(tempoRelativo('nao-e-data', agora)).toBe('');
    });
  });

  describe('localParaInstante e instanteParaLocal', () => {
    it('converte a hora do aparelho em ISO UTC (e volta ao mesmo valor)', () => {
      const iso = localParaInstante('2026-12-15T23:59');
      expect(iso).toBe(new Date(2026, 11, 15, 23, 59).toISOString());
      expect(instanteParaLocal(iso as string)).toBe('2026-12-15T23:59');
    });

    it('valor vazio ou malformado devolve null', () => {
      expect(localParaInstante('')).toBeNull();
      expect(localParaInstante('15/12/2026 23:59')).toBeNull();
      expect(localParaInstante('2026-12-15')).toBeNull();
    });

    it('instante invalido vira texto vazio', () => {
      expect(instanteParaLocal('x')).toBe('');
    });
  });
});
