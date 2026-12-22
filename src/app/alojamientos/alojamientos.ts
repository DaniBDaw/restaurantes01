import { DecimalPipe, SlicePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgxPaginationModule } from 'ngx-pagination';
import { Alojamiento } from '../alojamiento';
import { AlojamientosRurales } from '../alojamientos-rurales';
import { DatoPipe } from '../pipes/dato-pipe';
import { PluralPipe } from '../pipes/plural-pipe';
import { mismoTerritorio, normalizar, territoriosUnicos, unicosOrdenados } from '../texto';

@Component({
  selector: 'app-alojamientos',
  imports: [FormsModule, NgxPaginationModule, DecimalPipe, SlicePipe, DatoPipe, PluralPipe],
  templateUrl: './alojamientos.html',
})
export class Alojamientos {
  private servicio = inject(AlojamientosRurales);

  lista = signal<Alojamiento[]>([]);
  cargando = signal(true);
  error = signal('');

  // Filtros y página
  texto = signal('');
  territorio = signal('');
  municipio = signal('');
  pagina = signal(1);

  // Selects encadenados: los municipios dependen del territorio elegido
  territorios = computed(() => territoriosUnicos(this.lista().map((a) => a.territory)));

  private delTerritorio = computed(() => {
    const t = this.territorio();
    return t ? this.lista().filter((a) => mismoTerritorio(a.territory, t)) : this.lista();
  });

  municipios = computed(() => unicosOrdenados(this.delTerritorio().map((a) => a.municipality)));

  filtrados = computed(() => {
    const texto = normalizar(this.texto());
    const municipio = normalizar(this.municipio());
    return this.delTerritorio().filter(
      (a) =>
        normalizar(`${a.documentName} ${a.municipality}`).includes(texto) &&
        (!municipio || normalizar(a.municipality) === municipio),
    );
  });

  constructor() {
    this.servicio.todos().subscribe({
      next: (datos) => {
        this.lista.set(datos);
        this.cargando.set(false);
      },
      error: (e) => {
        console.error(e);
        this.error.set('No se han podido cargar los alojamientos.');
        this.cargando.set(false);
      },
    });
  }

  cambiarTexto(valor: string) {
    this.texto.set(valor);
    this.pagina.set(1);
  }

  cambiarTerritorio(valor: string) {
    this.territorio.set(valor);
    this.municipio.set(''); // un municipio de otro territorio no es válido
    this.pagina.set(1);
  }

  cambiarMunicipio(valor: string) {
    this.municipio.set(valor);
    this.pagina.set(1);
  }
}
