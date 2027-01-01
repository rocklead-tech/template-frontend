import { HttpParams } from '@angular/common/http';

/** Query string a partir de um objeto: ignora `undefined`, `null` e texto vazio. */
export function paraParams(filtro: object): HttpParams {
  let params = new HttpParams();
  for (const [chave, valor] of Object.entries(filtro)) {
    if (valor !== undefined && valor !== null && valor !== '') params = params.set(chave, String(valor));
  }
  return params;
}
