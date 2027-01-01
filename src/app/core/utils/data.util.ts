/**
 * Datas e horas no front. Sem fuso por empresa: tudo é mostrado e digitado no **fuso do aparelho**.
 *
 * - **Instante** (`criadoEm`, `atualizadoEm`): chega em ISO UTC (`...Z`). Exiba com o pipe `dataBr`.
 * - **Data de calendário** (`'YYYY-MM-DD'`): sem hora e sem fuso. Nunca use `new Date('YYYY-MM-DD')` (meia-noite UTC =
 *   dia anterior no Brasil) nem o corte do ISO em 10 caracteres.
 *
 * O fuso do aparelho nunca é enviado ao backend.
 */

const DATA_ISO = /^\d{4}-\d{2}-\d{2}$/;
const dois = (n: number) => String(n).padStart(2, '0');

/** Fuso do aparelho (ex.: 'America/Campo_Grande'). Só para exibir; nunca vai para o backend. */
export function fusoDoAparelho(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Sao_Paulo';
  } catch {
    return 'America/Sao_Paulo';
  }
}

/** Fuso em que as datas e horas são mostradas e digitadas: o do aparelho. */
export function fusoExibicao(): string {
  return fusoDoAparelho();
}

export function ehDataCalendario(valor: unknown): valor is string {
  return typeof valor === 'string' && DATA_ISO.test(valor);
}

const formatadores = new Map<string, Intl.DateTimeFormat>();
function partes(instante: Date, fuso: string) {
  let f = formatadores.get(fuso);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone: fuso, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
    });
    formatadores.set(fuso, f);
  }
  const p = Object.fromEntries(f.formatToParts(instante).map((x) => [x.type, x.value]));
  return { ano: +p['year'], mes: +p['month'], dia: +p['day'], hora: +p['hour'], minuto: +p['minute'] };
}

/** Dia do calendário ('YYYY-MM-DD') em que o instante cai no fuso (padrão: o do aparelho). */
export function dataIso(instante: Date = new Date(), fuso = fusoExibicao()): string {
  const p = partes(instante, fuso);
  return `${p.ano}-${dois(p.mes)}-${dois(p.dia)}`;
}

/** Hora 'HH:mm' em que o instante cai no fuso (padrão: o do aparelho). */
export function horaIso(instante: Date, fuso = fusoExibicao()): string {
  const p = partes(instante, fuso);
  return `${dois(p.hora)}:${dois(p.minuto)}`;
}

/** "Hoje" ('YYYY-MM-DD') no fuso do aparelho. */
export function hoje(): string {
  return dataIso(new Date());
}

/** Primeiro dia do mês atual no fuso do aparelho. */
export function inicioDoMes(): string {
  return `${hoje().slice(0, 7)}-01`;
}

/** Soma dias a uma data de calendário (sem fuso). */
export function somarDiasIso(data: string, dias: number): string {
  const [a, m, d] = data.split('-').map(Number);
  const r = new Date(Date.UTC(a, m - 1, d + dias));
  return `${r.getUTCFullYear()}-${dois(r.getUTCMonth() + 1)}-${dois(r.getUTCDate())}`;
}

/** Dia da semana de uma data de calendário (0 = domingo). */
export function diaDaSemana(data: string): number {
  const [a, m, d] = data.split('-').map(Number);
  return new Date(Date.UTC(a, m - 1, d)).getUTCDay();
}

/** Data de calendário → `Date` ao meio-dia UTC, só para formatar com `timeZone: 'UTC'` (nunca para enviar). */
export function dataCalendarioParaDate(data: string): Date {
  const [a, m, d] = data.split('-').map(Number);
  return new Date(Date.UTC(a, m - 1, d, 12));
}

/** Dias de calendário entre duas datas `'YYYY-MM-DD'` (`depois` − `antes`), sem fuso. */
export function diasEntre(antes: string, depois: string): number {
  const [a1, m1, d1] = antes.split('-').map(Number);
  const [a2, m2, d2] = depois.split('-').map(Number);
  return Math.round((Date.UTC(a2, m2 - 1, d2) - Date.UTC(a1, m1 - 1, d1)) / 86_400_000);
}

/**
 * Tempo decorrido em texto curto, no fuso do aparelho: "agora", "há 5 min", "há 3 h", "ontem", "há 4 dias" e, depois de
 * 30 dias, a data (`dd/mm/aaaa`). Instante no futuro vale "agora".
 */
export function tempoRelativo(instante: string, agora: Date = new Date()): string {
  const quando = new Date(instante);
  if (Number.isNaN(quando.getTime())) return '';
  const minutos = Math.floor((agora.getTime() - quando.getTime()) / 60_000);
  if (minutos < 1) return 'agora';
  if (minutos < 60) return `há ${minutos} min`;
  const dias = diasEntre(dataIso(quando), dataIso(agora));
  if (dias <= 0) return `há ${Math.floor(minutos / 60)} h`;
  if (dias === 1) return 'ontem';
  if (dias <= 30) return `há ${dias} dias`;
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: fusoExibicao() }).format(quando);
}

/**
 * Valor de `<input type="datetime-local">` (`'YYYY-MM-DDTHH:mm'`, hora do aparelho) → instante ISO UTC para enviar.
 * Devolve `null` se o valor estiver vazio ou malformado.
 */
export function localParaInstante(valor: string): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(valor);
  if (!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

/** Instante ISO UTC → valor de `<input type="datetime-local">` na hora do aparelho. */
export function instanteParaLocal(instante: string): string {
  const d = new Date(instante);
  return Number.isNaN(d.getTime()) ? '' : `${dataIso(d)}T${horaIso(d)}`;
}
