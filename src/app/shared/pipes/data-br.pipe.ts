import { Pipe, PipeTransform } from '@angular/core';

import { dataCalendarioParaDate, ehDataCalendario, fusoExibicao } from '../../core/utils/data.util';

type Formato = 'curta' | 'completa' | 'data-hora' | 'hora' | 'curta-hora';

const OPCOES: Record<Formato, Intl.DateTimeFormatOptions> = {
  curta: { day: '2-digit', month: '2-digit', year: 'numeric' },
  completa: { day: '2-digit', month: 'long', year: 'numeric' },
  'data-hora': { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' },
  'curta-hora': { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' },
  hora: { hour: '2-digit', minute: '2-digit' },
};

/**
 * Data no padrão brasileiro.
 * - Instante ISO (`2026-11-23T03:49:07.887Z`): no fuso do aparelho (ou no `fuso` informado).
 * - Data de calendário (`2026-11-25`): exibida como está, sem fuso.
 */
@Pipe({ name: 'dataBr' })
export class DataBrPipe implements PipeTransform {
  transform(valor: string | Date | null | undefined, formato: Formato = 'curta', fuso?: string): string {
    if (!valor) return '—';
    const calendario = typeof valor === 'string' && ehDataCalendario(valor);
    const zona = calendario ? 'UTC' : fuso ?? fusoExibicao();
    const d = typeof valor === 'string' ? (calendario ? dataCalendarioParaDate(valor) : new Date(valor)) : valor;
    return Number.isNaN(d.getTime()) ? '—' : new Intl.DateTimeFormat('pt-BR', { ...OPCOES[formato], timeZone: zona }).format(d);
  }
}
