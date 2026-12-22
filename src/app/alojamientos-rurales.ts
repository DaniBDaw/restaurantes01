import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Alojamiento } from './alojamiento';

/** La API devuelve textos con entidades HTML (&ntilde;...). */
function decodificar(texto = ''): string {
  return new DOMParser().parseFromString(texto, 'text/html').documentElement.textContent ?? '';
}

@Service()
export class AlojamientosRurales {
  private http = inject(HttpClient);
  // API externa: en desarrollo pasa por proxy.conf.json y en Netlify por _redirects
  private readonly url = '/api/alojamientos';

  todos(): Observable<Alojamiento[]> {
    return this.http.get<Alojamiento[]>(this.url).pipe(
      map((datos) =>
        datos.map((a) => ({
          ...a,
          documentDescription: decodificar(a.documentDescription),
          web: a.web && !/^https?:/i.test(a.web) ? `https://${a.web}` : a.web,
        })),
      ),
    );
  }
}
