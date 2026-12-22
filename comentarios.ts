import { Service, signal } from '@angular/core';

export interface Comentario {
  restauranteId: string;
  nombre: string;
  puntuacion: number;
  texto: string;
  fecha: string;
}

/** Comentarios de los restaurantes, guardados en el navegador (localStorage). */
@Service()
export class Comentarios {
  private readonly CLAVE = 'restaurantes01.comentarios';
  private _lista = signal<Comentario[]>(this.cargar());

  /** filter(): todos los comentarios de un restaurante. */
  deRestaurante(id: string): Comentario[] {
    return this._lista().filter((c) => c.restauranteId === id);
  }

  /** some(): ¿tiene algún comentario? */
  tiene(id: string): boolean {
    return this._lista().some((c) => c.restauranteId === id);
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
