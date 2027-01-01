import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'moedaBrl' })
export class MoedaBrlPipe implements PipeTransform {
  private readonly fmt = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

  transform(valor: number | string | null | undefined): string {
    if (valor === null || valor === undefined || valor === '') return '—';
    const n = typeof valor === 'string' ? Number(valor) : valor;
    if (Number.isNaN(n)) return '—';
    return this.fmt.format(n);
  }
}
