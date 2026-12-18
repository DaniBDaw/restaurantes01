import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Restaurante } from './restaurante';

@Injectable({
  providedIn: 'root',
})
export class Restaurantes {
  private http = inject(HttpClient);
  private readonly url = '/locations';

  /** Todos los restaurantes. */
  todos(): Observable<Restaurante[]> {
    return this.http.get<Restaurante[]>(this.url);
  }


  uno(id: string): Observable<Restaurante> {
    return this.http.get<Restaurante>(`${this.url}/${encodeURIComponent(id)}`);
  }
}
