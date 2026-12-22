import { Pipe, PipeTransform } from '@angular/core';

/**
 * Elige el singular o el plural según la cantidad.
 *   {{ 1 | plural:'restaurante':'restaurantes' }}    → restaurante
 *   {{ 600 | plural:'restaurante':'restaurantes' }}  → restaurantes
 */
@Pipe({ name: 'plural' })
export class PluralPipe implements PipeTransform {
  transform(cantidad: number, singular: string, plural: string): string {
    return cantidad === 1 ? singular : plural;
  }
}
