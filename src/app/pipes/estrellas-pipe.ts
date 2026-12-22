import { Pipe, PipeTransform } from '@angular/core';

/**
 * Convierte un número en símbolos.
 *   {{ '3' | estrellas }}      → ★★★
 *   {{ '2' | estrellas:'☀' }}  → ☀☀
 *   {{ '' | estrellas }}       → (vacío)
 */
@Pipe({ name: 'estrellas' })
export class EstrellasPipe implements PipeTransform {
  transform(valor: string | number | undefined, simbolo = '★'): string {
    return simbolo.repeat(Number(valor) || 0);
  }
}
