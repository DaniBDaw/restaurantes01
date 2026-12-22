import { DecimalPipe } from '@angular/common';
import { Component, computed, effect, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NgxPaginationModule } from 'ngx-pagination';
import { Comentarios } from '../comentarios';
import { Filtros, FiltrosGuardados } from '../filtros';
import { DatoPipe } from '../pipes/dato-pipe';
import { EstrellasPipe } from '../pipes/estrellas-pipe';
import { PluralPipe } from '../pipes/plural-pipe';
import { Restaurante } from '../restaurante';
import { Restaurantes } from '../restaurantes';
import { mismoTerritorio, normalizar, territoriosUnicos, unicosOrdenados } from '../texto';

@Component({
  selector: 'app-restaurante-lista',
  imports: [
    RouterLink,
    FormsModule,
    NgxPaginationModule,
    DecimalPipe,
    DatoPipe,
    EstrellasPipe,
    PluralPipe,
  ],
  templateUrl: './restaurante-lista.html',
  styleUrl: './restaurante-lista.css',
})
export class RestauranteLista implements OnInit {
  private servicio = inject(Restaurantes);
  private router = inject(Router);
  private filtrosGuardados = inject(FiltrosGuardados);
  comentarios = inject(Comentarios);

  // Datos y estado
  restaurantes = signal<Restaurante[]>([]);
  cargando = signal(true);
  error = signal('');

  // Filtros
  nombre = signal(''); // se busca al pulsar el botón
  texto = signal('');
  territorio = signal('');
  municipio = signal('');
  tipo = signal('');
  soloMichelin = signal(false);
  orden = signal<Filtros['orden']>('ninguno');

  // Paginación
  pagina = signal(1);
  porPagina = 15;

  // Listas para los select
  territorios = computed(() => territoriosUnicos(this.restaurantes().map((r) => r.territory)));

  /** Paso 8: todos los municipios, sin repetir y ordenados. */
  todosLosMunicipios = computed(() =>
    unicosOrdenados(this.restaurantes().map((r) => r.municipality)),
  );

  /** Paso 9: solo los municipios del territorio elegido. */
  municipios = computed(() => {
    const t = this.territorio();
    if (!t) return this.todosLosMunicipios();
    return unicosOrdenados(
      this.restaurantes()
        .filter((r) => mismoTerritorio(r.territory, t))
        .map((r) => r.municipality),
    );
  });

  tipos = computed(() => unicosOrdenados(this.restaurantes().map((r) => r.restorationType)));

  /** Restaurantes que cumplen todos los filtros (y ordenados, si se pide). */
  filtrados = computed(() => {
    const nombre = normalizar(this.nombre());
    const texto = normalizar(this.texto());
    const territorio = this.territorio();
    const municipio = normalizar(this.municipio());
    const tipo = normalizar(this.tipo());
    const soloMichelin = this.soloMichelin();

    const lista = this.restaurantes().filter(
      (r) =>
        (!nombre || normalizar(r.documentName).includes(nombre)) &&
        (!texto || normalizar(r.municipality).includes(texto)) &&
        (!territorio || mismoTerritorio(r.territory, territorio)) &&
        (!municipio || normalizar(r.municipality) === municipio) &&
        (!tipo || normalizar(r.restorationType) === tipo) &&
        (!soloMichelin || Number(r.michelinStar) > 0),
    );

    const orden = this.orden();
    if (orden !== 'ninguno') {
      const signo = orden === 'asc' ? 1 : -1;
      return [...lista].sort((a, b) => signo * a.documentName.localeCompare(b.documentName));
    }
    return lista;
  });

  hayFiltros = computed(
    () =>
      !!this.nombre() ||
      !!this.texto() ||
      !!this.territorio() ||
      !!this.municipio() ||
      !!this.tipo() ||
      this.soloMichelin(),
  );

  constructor() {
    this.recuperarFiltros();
    // Guardar los filtros cada vez que cambian (el servicio los pone en localStorage)
    effect(() => {
      this.filtrosGuardados.guardar({
        nombre: this.nombre(),
        texto: this.texto(),
        territorio: this.territorio(),
        municipio: this.municipio(),
        tipo: this.tipo(),
        soloMichelin: this.soloMichelin(),
        orden: this.orden(),
        pagina: this.pagina(),
      });
    });
  }

  ngOnInit(): void {
    this.servicio.todos().subscribe({
      next: (datos) => {
        // Paso 4: en la consola, cuántos han llegado y la propia lista
        console.log(`Restaurantes cargados: ${datos.length}`);
        console.log(datos);
        this.restaurantes.set(datos);
        this.cargando.set(false);
      },
      error: (e) => {
        console.error(e);
        this.error.set('No se han podido cargar los restaurantes. Inténtalo de nuevo.');
        this.cargando.set(false);
      },
    });
  }

  // ---- Cambios de filtros: siempre se vuelve a la página 1 ----

  buscarNombre(valor: string) {
    this.nombre.set(valor);
    this.pagina.set(1);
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

  cambiarTipo(valor: string) {
    this.tipo.set(valor);
    this.pagina.set(1);
  }

  cambiarMichelin(valor: boolean) {
    this.soloMichelin.set(valor);
    this.pagina.set(1);
  }

  cambiarOrden() {
    const siguiente = { ninguno: 'asc', asc: 'desc', desc: 'ninguno' } as const;
    this.orden.set(siguiente[this.orden()]);
    this.pagina.set(1);
  }

  limpiarFiltros() {
    this.nombre.set('');
    this.texto.set('');
    this.territorio.set('');
    this.municipio.set('');
    this.tipo.set('');
    this.soloMichelin.set(false);
    this.pagina.set(1);
  }

  /** Paso 12: restaurante al azar (del territorio elegido o de toda Euskadi). */
  alAzar() {
    const t = this.territorio();
    const lista = t
      ? this.restaurantes().filter((r) => mismoTerritorio(r.territory, t))
      : this.restaurantes();
    if (lista.length === 0) return;
    const indice = Math.floor(Math.random() * lista.length); // entero entre 0 y length - 1
    this.router.navigate(['/detalle', lista[indice].id]);
  }

  private recuperarFiltros() {
    const f = this.filtrosGuardados.cargar();
    this.nombre.set(f.nombre ?? '');
    this.texto.set(f.texto ?? '');
    this.territorio.set(f.territorio ?? '');
    this.municipio.set(f.municipio ?? '');
    this.tipo.set(f.tipo ?? '');
    this.soloMichelin.set(!!f.soloMichelin);
    this.orden.set(f.orden ?? 'ninguno');
    this.pagina.set(f.pagina ?? 1);
  }
}
