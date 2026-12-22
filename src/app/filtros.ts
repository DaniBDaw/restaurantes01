import { Service } from '@angular/core';

/** Filtros de la lista que se conservan al volver del detalle o con F5. */
export interface Filtros {
  nombre: string;
  texto: string;
  territorio: string;
  municipio: string;
  tipo: string;
  soloMichelin: boolean;
  orden: 'ninguno' | 'asc' | 'desc';
  pagina: number;
}

@Service()
export class FiltrosGuardados {
  private readonly CLAVE = 'restaurantes01.filtros';

  cargar(): Partial<Filtros> {
    try {
      return JSON.parse(localStorage.getItem(this.CLAVE) ?? '{}');
    } catch {
      return {}; // datos guardados no válidos: se ignoran
    }
  }

  guardar(filtros: Filtros) {
    localStorage.setItem(this.CLAVE, JSON.stringify(filtros));
  }
}
