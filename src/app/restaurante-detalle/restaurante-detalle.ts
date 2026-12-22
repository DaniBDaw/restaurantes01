import { Location, UpperCasePipe } from '@angular/common';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { ComentariosRestaurante } from '../comentarios/comentarios-restaurante';
import { DatoPipe } from '../pipes/dato-pipe';
import { EstrellasPipe } from '../pipes/estrellas-pipe';
import { Restaurante } from '../restaurante';
import { Restaurantes } from '../restaurantes';

@Component({
  selector: 'app-restaurante-detalle',
  imports: [RouterLink, UpperCasePipe, DatoPipe, EstrellasPipe, ComentariosRestaurante],
  templateUrl: './restaurante-detalle.html',
  styleUrl: './restaurante-detalle.css',
})
export class RestauranteDetalle {
  private servicio = inject(Restaurantes);
  private sanitizer = inject(DomSanitizer);
  private router = inject(Router);
  private location = inject(Location);

  /** Parámetro de la ruta detalle/:id (withComponentInputBinding en app.config.ts). */
  id = input.required<string>();

  restaurante = signal<Restaurante | null>(null);
  cargando = signal(true);
  error = signal('');

  /** URL de la web, con https:// si no lo trae. Vacía si no hay web. */
  web = computed(() => {
    const w = (this.restaurante()?.web ?? '').trim();
    if (!w) return '';
    return /^https?:\/\//i.test(w) ? w : `https://${w}`;
  });

  /** Coordenadas en formato "LAT,LON", o vacío si no hay. */
  coordenadas = computed(() => {
    const r = this.restaurante();
    const lat = (r?.latwgs84 ?? '').trim();
    const lon = (r?.lonwgs84 ?? '').trim();
    return lat && lon ? `${lat},${lon}` : '';
  });

  /** Mapa integrado en la página (aportación personal). */
  mapaIntegrado = computed<SafeResourceUrl | null>(() => {
    const c = this.coordenadas();
    if (!c) return null;
    return this.sanitizer.bypassSecurityTrustResourceUrl(
      `https://maps.google.com/maps?q=${c}&z=15&output=embed`,
    );
  });

  // Posición en la lista, para los botones «Anterior» y «Siguiente»
  private posicion = computed(() => this.servicio.lista().findIndex((r) => r.id === this.id()));
  anterior = computed(() => this.servicio.lista()[this.posicion() - 1]);
  siguiente = computed(() =>
    this.posicion() >= 0 ? this.servicio.lista()[this.posicion() + 1] : undefined,
  );

  constructor() {
    // Si se entra directamente o con F5, todavía no hay lista: se pide
    if (this.servicio.lista().length === 0) {
      this.servicio.todos().subscribe({ error: (e) => console.error(e) });
    }

    // Cada vez que cambia el id, se pide el restaurante (funciona también con F5)
    effect(() => {
      const id = this.id();
      this.cargando.set(true);
      this.error.set('');
      this.servicio.uno(id).subscribe({
        next: (r) => {
          this.restaurante.set(r);
          this.cargando.set(false);
        },
        error: () => {
          this.restaurante.set(null);
          this.error.set('No se ha podido cargar el restaurante. Vuelve a la lista e inténtalo de nuevo.');
          this.cargando.set(false);
        },
      });
    });
  }

  /** Paso 10: la web en una pestaña nueva. */
  abrirWeb() {
    window.open(this.web(), '_blank', 'noopener');
  }

  /** Paso 11: la ubicación en Google Maps, en una pestaña nueva. */
  abrirMapa() {
    window.open(
      `https://www.google.com/maps/search/?api=1&query=${this.coordenadas()}`,
      '_blank',
      'noopener',
    );
  }

  /** Volver a la página anterior, como «atrás» en el navegador. */
  volver() {
    this.location.back();
  }

  /** Ir a otro restaurante desde el código. */
  irA(restaurante: Restaurante) {
    this.router.navigate(['/detalle', restaurante.id]);
  }
}
