import { Pipe, PipeTransform } from '@angular/core';

/**
 * Si falta un dato, muestra otro texto en lugar de dejarlo vacío.
 *   {{ '' | dato }}                 → —
 *   {{ '' | dato:'Sin teléfono' }}  → Sin teléfono
 */
@Pipe({ name: 'dato' })
export class DatoPipe implements PipeTransform {
  transform(valor: string | undefined | null, siFalta = '—'): string {
    return valor?.trim() || siFalta;
  }
}
