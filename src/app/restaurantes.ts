import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../environments/environment';
import { Restaurante } from './restaurante';

@Service()
export class Restaurantes {
  private http = inject(HttpClient);
  // ng serve → json-server; ng build → API de producción (src/environments)
  private readonly url = `${environment.apiUrl}/locations`;

  /** Última lista recibida: el detalle la usa para «Anterior» y «Siguiente». */
  lista = signal<Restaurante[]>([]);

  /** Todos los restaurantes. */
  todos(): Observable<Restaurante[]> {
    return this.http.get<Restaurante[]>(this.url).pipe(tap((datos) => this.lista.set(datos)));
  }

  /** Un restaurante, según su id. */
  uno(id: string): Observable<Restaurante> {
    return this.http.get<Restaurante>(`${this.url}/${encodeURIComponent(id)}`);
  }
}
