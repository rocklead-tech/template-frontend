import { HttpContextToken } from '@angular/common/http';

/** `true` no HttpContext da chamada que roda sozinha (consulta periódica, sessão): erro de rede ou 5xx não vira toast. */
export const SEM_AVISO_DE_ERRO = new HttpContextToken<boolean>(() => false);
