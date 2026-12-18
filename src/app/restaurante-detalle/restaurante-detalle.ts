import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { Restaurante } from '../restaurante';
import { Restaurantes } from '../restaurantes';

@Component({
  selector: 'app-restaurante-detalle',
  imports: [RouterLink],
  templateUrl: './restaurante-detalle.html',
  styleUrl: './restaurante-detalle.css',
})
export class RestauranteDetalle {
  private servicio = inject(Restaurantes);
  private sanitizer = inject(DomSanitizer);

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

  estrellas = computed(() => Number(this.restaurante()?.michelinStar) || 0);
  solesRepsol = computed(() => Number(this.restaurante()?.repsolSun) || 0);

  constructor() {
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
          this.error.set(
            'No se ha encontrado el restaurante. Si se ha reiniciado json-server, los id han cambiado: vuelve al inicio.',
          );
          this.cargando.set(false);
        },
      });
    });
  }

  /** Paso 10: la web en una pestaña nueva. */
  abrirWeb() {
    window.open(this.web(), '_blank');
  }

  /** Paso 11: la ubicación en Google Maps, en una pestaña nueva. */
  abrirMapa() {
    window.open(`https://www.google.com/maps/search/?api=1&query=${this.coordenadas()}`, '_blank');
  }

  /** Si falta un dato, un guion en lugar de dejarlo vacío. */
  dato(valor: string | undefined): string {
    return valor?.trim() ? valor.trim() : '—';
  }
}
