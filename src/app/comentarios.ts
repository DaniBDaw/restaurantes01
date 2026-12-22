import { Service, signal } from '@angular/core';
import { Restaurante } from './restaurante';

export interface Comentario {
  restaurante: string; // clave del restaurante, no su id (ver claveDe)
  nombre: string;
  puntuacion: number;
  texto: string;
  fecha: string;
}

/**
 * Texto que identifica siempre al mismo restaurante. No se usa el id porque
 * json-server genera otros nuevos cada vez que se reinicia.
 */
export function claveDe(r: Restaurante): string {
  return r.friendlyUrl || `${r.documentName} · ${r.municipality ?? ''}`;
}

/** Comentarios de los restaurantes, guardados en el navegador (localStorage). */
@Service()
export class Comentarios {
  private readonly CLAVE = 'restaurantes01.comentarios';
  private _lista = signal<Comentario[]>(this.cargar());

  /** filter(): todos los comentarios de un restaurante. */
  deRestaurante(clave: string): Comentario[] {
    return this._lista().filter((c) => c.restaurante === clave);
  }

  /** some(): ¿tiene algún comentario? */
  tiene(r: Restaurante): boolean {
    return this._lista().some((c) => c.restaurante === claveDe(r));
  }

  anadir(nuevo: Comentario) {
    // {...nuevo}: una copia, para no guardar el mismo objeto del formulario
    this._lista.update((l) => [...l, { ...nuevo }]);
    this.guardar();
  }

  borrar(comentario: Comentario) {
    this._lista.update((l) => l.filter((c) => c !== comentario));
    this.guardar();
  }

  private cargar(): Comentario[] {
    try {
      return JSON.parse(localStorage.getItem(this.CLAVE) ?? '[]');
    } catch {
      return []; // datos guardados no válidos: se ignoran
    }
  }

  private guardar() {
    localStorage.setItem(this.CLAVE, JSON.stringify(this._lista()));
  }
}
