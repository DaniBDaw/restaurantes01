import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Restaurante } from './restaurante';

@Injectable({
  providedIn: 'root',
})
export class Restaurantes {
  private http = inject(HttpClient);
  private url = 'http://localhost:3000/locations';

  /** Todos los restaurantes. */
  todos(): Observable<Restaurante[]> {
    return this.http.get<Restaurante[]>(this.url);
  }

  /** Un solo restaurante, por su id (generado por json-server). */
  uno(id: string): Observable<Restaurante> {
    return this.http.get<Restaurante>(`${this.url}/${id}`);
  }
}
