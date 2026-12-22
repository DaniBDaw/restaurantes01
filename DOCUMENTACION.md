# Reto de los restaurantes · restaurantes01

Desarrollo de interfaces · 2.º DAM

## Índice

1. [Cómo arrancar el proyecto](#cómo-arrancar-el-proyecto)
2. [Estructura del proyecto](#estructura-del-proyecto)
3. [Pasos realizados y respuestas](#pasos-realizados-y-respuestas)
4. [Aportaciones personales](#aportaciones-personales)
5. [Comprobaciones](#comprobaciones)
6. [Resumen para el examen](#resumen-para-el-examen)
7. [Dónde está cada tema de las presentaciones](#dónde-está-cada-tema-de-las-presentaciones)

---

## Cómo arrancar el proyecto

Requisitos: Node.js 20 o superior.

```bash
npm install
```

Terminal 1, la API (json-server, instalado como dependencia de desarrollo):

```bash
npm run api
# equivale a:  cd public && npx json-server restaurantes.json
```

Comprobad http://localhost:3000/locations.

Terminal 2, la aplicación:

```bash
npx ng serve
```

Abrid http://localhost:4200.

> **Nota sobre los datos.** El archivo `public/restaurantes.json` se ha generado con la versión
> actual del conjunto de datos de Open Data Euskadi (600 restaurantes). El archivo que da el
> profesor tiene 711 restaurantes y algunos territorios mal escritos (`BIZKAIA`,
> `Gipuzkoa Gipuzkoa`…). Basta con sustituir `public/restaurantes.json` por el del profesor: el
> código ya trata esas variantes (se ha probado con un archivo que las incluye).

---

## Estructura del proyecto

| Archivo / clase | Qué hace |
| --- | --- |
| `src/app/restaurante.ts` (interfaz `Restaurante`) | Tipo de los datos de un restaurante (quicktype + correcciones a mano) |
| `src/app/restaurantes.ts` (servicio `Restaurantes`) | `todos()` y `uno(id)`, los dos devuelven un `Observable` |
| `src/app/texto.ts` | Funciones de ayuda: normalizar textos, municipios y territorios sin repetir |
| `src/app/restaurante-lista/` (componente `RestauranteLista`) | Página `/restaurantes`: filtros, número, tabla y paginación |
| `src/app/restaurante-detalle/` (componente `RestauranteDetalle`) | Página de un restaurante (`detalle/:id`) |
| `src/app/app.ts`, `app.html`, `app.routes.ts`, `app.config.ts` | Cabecera (el logo lleva al inicio), `<router-outlet />`, rutas y proveedores |
| `src/app/inicio/`, `alojamientos/`, `no-encontrada/` | Portada, alojamientos rurales y página 404 |
| `src/app/comentarios.ts` y `comentarios/` | Servicio (localStorage) y formulario de comentarios |
| `src/app/filtros.ts` (servicio `FiltrosGuardados`) | Guarda los filtros en localStorage |
| `src/app/alojamientos-rurales.ts` (servicio) | Pide los alojamientos a Open Data Euskadi |
| `src/app/pipes/` | Pipes propios: `dato`, `estrellas` y `plural` |
| `src/environments/` | URL de la API en desarrollo y en producción |
| `public/_redirects` | Redirecciones de Netlify |
| `public/restaurantes.json` | Datos para json-server |
| `public/logo.svg` | Logo de la cabecera |

---

## Pasos realizados y respuestas

### Paso 0. Proyecto

```bash
ng new restaurantes01 --style=css --ssr=false
cd restaurantes01
npm install bootstrap@5.3 ngx-pagination
npm install -D json-server
```

Bootstrap 5.3 se ha añadido mediante npm, en `angular.json`:

```json
"styles": [
  "node_modules/bootstrap/dist/css/bootstrap.min.css",
  "src/styles.css"
]
```

`app.config.ts`:

```ts
import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(),
    // withComponentInputBinding: el parámetro :id llega al componente con input()
    provideRouter(routes, withComponentInputBinding()),
    { provide: LOCALE_ID, useValue: 'es' }, // fechas y números en castellano
  ],
};
```

Angular 22 es *zoneless* por defecto: la vista se actualiza cuando cambian los signals.

### Paso 1. Comprobar el JSON con json-server

```bash
cd public
npx json-server restaurantes.json
```

http://localhost:3000/locations devuelve un array con **600** restaurantes con nuestro archivo
(711 con el del profesor).

**Pregunta: el archivo descargado de Open Data Euskadi no es exactamente este. ¿Qué ha cambiado
y por qué necesita json-server ese cambio?**

El archivo original es directamente un **array** (`[ {...}, {...} ]`). El nuestro es un
**objeto** con una propiedad `locations` que contiene ese array:

```json
{
  "locations": [
    { "documentName": "Agorregi", ... },
    ...
  ]
}
```

json-server convierte cada propiedad del objeto raíz en un **recurso** con su ruta REST
(`/locations`, `/locations/:id`). Con un array en la raíz no hay nombre de recurso, así que
json-server no sabría qué rutas crear.

Además, el archivo original **no tiene campo `id`**. json-server 1.x genera uno para cada
restaurante (del tipo `XAKpiFKDos4`), pero son distintos cada vez que se reinicia. Por eso no
guardamos ningún id en ningún sitio: ni en el JSON ni en localStorage. Los comentarios se
guardan con `friendlyUrl` (la dirección de la ficha oficial), que no cambia y no se repite:

```ts
export function claveDe(r: Restaurante): string {
  return r.friendlyUrl || `${r.documentName} · ${r.municipality ?? ''}`;
}
```

### Paso 2. Comprobar el JSON a través de la carpeta public

Con `ng serve` en marcha, http://localhost:4200/restaurantes.json devuelve el archivo, lo que
confirma que es correcto.

**Pregunta: ¿qué problema puede tener que el JSON esté en `public/`?**

Todo lo que hay en `public/` se copia tal cual en `dist/` al hacer `ng build`. Por eso:

- El archivo (unos **1,2 MB**) va dentro de la aplicación publicada, aunque la aplicación no
  lo usa (los datos se leen de json-server). La aplicación ocupa más y tarda más en desplegarse.
- Cualquiera puede descargarlo desde `/restaurantes.json`: se publican los datos completos.
- Los datos quedan "congelados" en el build: para actualizarlos habría que volver a compilar.
- Durante el desarrollo, si json-server modifica el archivo (POST, PUT, DELETE), `ng serve`
  detecta el cambio en `public/` y recarga.

Lo correcto en un proyecto real es tener los datos fuera de `public/` (en el servidor o en
una carpeta aparte, por ejemplo `datos/`).

### Paso 3. Modelo de datos con quicktype

Se copió la respuesta de http://localhost:3000/locations (con `id`) en
https://app.quicktype.io/ (lenguaje TypeScript, nombre `Restaurante`) y se guardó en
`src/app/restaurante.ts`.

Revisión a mano:

- quicktype gratuito solo procesa parte del JSON, así que puede no ver todos los casos.
- Se añadió `id: string` (lo crea json-server; no está en el archivo original).
- No todos los restaurantes tienen todos los campos (en el archivo del profesor faltan, por
  ejemplo, `phone` o `address` en algunos). Un campo que puede faltar se indica en una
  interfaz con **`?`** (campo opcional): `phone?: string;`.
- Solo `id`, `documentName` y `documentDescription` se dejan obligatorios.

```ts
export interface Restaurante {
  id: string;
  documentName: string;
  documentDescription: string;
  phone?: string;
  address?: string;
  web?: string;
  municipality?: string;
  locality?: string;
  territory?: string;
  latwgs84?: string;
  lonwgs84?: string;
  restorationType?: string;
  michelinStar?: string;
  // ... (el resto de campos, todos opcionales)
}
```

### Paso 4. Servicio y datos en la consola

`src/app/restaurantes.ts`:

```ts
@Service()
export class Restaurantes {
  private http = inject(HttpClient);
  // ng serve → http://localhost:3000; ng build → environment.ts
  private readonly url = `${environment.apiUrl}/locations`;

  lista = signal<Restaurante[]>([]); // para «Anterior» y «Siguiente»

  todos(): Observable<Restaurante[]> {
    return this.http.get<Restaurante[]>(this.url).pipe(tap((datos) => this.lista.set(datos)));
  }

  uno(id: string): Observable<Restaurante> {
    return this.http.get<Restaurante>(`${this.url}/${encodeURIComponent(id)}`);
  }
}
```

En `RestauranteLista`, al cargar:

```ts
ngOnInit(): void {
  this.servicio.todos().subscribe({
    next: (datos) => {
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
```

### Paso 5. Página de inicio (lista)

- Datos en un signal: `restaurantes = signal<Restaurante[]>([])`.
- Los filtros también son signals, y la lista filtrada es un `computed`, que se recalcula sola
  cuando cambia cualquiera de ellos.
- Búsqueda por municipio sin distinguir mayúsculas y minúsculas (`toLowerCase()` +
  `includes()`).
- Número de restaurantes que se ven: `filtrados().length`.

```ts
filtrados = computed(() => {
  const nombre = normalizar(this.nombre());
  const texto = normalizar(this.texto());
  const territorio = this.territorio();
  const municipio = normalizar(this.municipio());
  // ...
  return this.restaurantes().filter(
    (r) =>
      (!nombre || normalizar(r.documentName).includes(nombre)) &&
      (!texto || normalizar(r.municipality).includes(texto)) &&
      (!territorio || mismoTerritorio(r.territory, territorio)) &&
      (!municipio || normalizar(r.municipality) === municipio),
      // + tipo y Michelin (aportaciones)
  );
});
```

```ts
// texto.ts
export function normalizar(texto: string | undefined | null): string {
  return (texto ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
}
```

Tabla (fragmento):

```html
<p>{{ filtrados().length | number }} {{ filtrados().length | plural: 'restaurante' : 'restaurantes' }}</p>
<table class="table table-hover align-middle">
  <thead class="table-dark">
    <tr><th>Nombre</th><th>Municipio</th><th>Territorio</th><th></th></tr>
  </thead>
  <tbody>
    @for (r of filtrados() | paginate: { itemsPerPage: porPagina, currentPage: pagina() }; track r.id) {
      <tr>
        <td>{{ r.documentName }}</td>
        <td>{{ r.municipality | dato }}</td>
        <td>{{ r.territory | dato }}</td>
        <td><a class="btn btn-sm btn-outline-danger" [routerLink]="['/detalle', r.id]">Detalles</a></td>
      </tr>
    }
  </tbody>
</table>
```

**Pregunta: ¿qué campo usar para el municipio, `locality` o `municipality`?**

Usamos **`municipality`**:

- `locality` está vacío en muchos restaurantes (142 de 600 en nuestro archivo), así que con
  él esos restaurantes no tendrían municipio y no aparecerían al buscar.
- `municipality` está relleno siempre (o casi siempre) y es el nombre oficial del municipio,
  igual que lo usan `municipalitycode` y `territory`. `locality` es la localidad o el barrio
  (puede ser un núcleo de población dentro del municipio), lo que no sirve para agrupar.

### Paso 6. Página de detalle

Ruta en `app.routes.ts`:

```ts
export const routes: Routes = [
  { path: '', loadComponent: () => import('./inicio/inicio').then((m) => m.Inicio), title: '...' },
  { path: 'restaurantes', loadComponent: ... },
  { path: 'detalle/:id', loadComponent: ... },
  { path: 'alojamientos', loadComponent: ... },
  { path: 'inicio', redirectTo: '', pathMatch: 'full' },
  { path: '**', loadComponent: ... }, // página 404, siempre la última
];
```

El parámetro llega con `input()` gracias a `withComponentInputBinding()`. Un `effect` pide el
restaurante cada vez que cambia el id, así que con F5 la página también funciona (vuelve a
pedirlo a json-server).

```ts
id = input.required<string>();
restaurante = signal<Restaurante | null>(null);

constructor() {
  effect(() => {
    const id = this.id();
    this.servicio.uno(id).subscribe({
      next: (r) => { this.restaurante.set(r); this.cargando.set(false); },
      error: () => { this.error.set('No se ha encontrado el restaurante...'); this.cargando.set(false); },
    });
  });
}
```

Se muestran nombre, descripción, municipio, dirección y teléfono (y además tipo, territorio,
correo, capacidad, estrellas Michelin y soles Repsol). Diseño con una tarjeta de Bootstrap:
cabecera con degradado, dos columnas (datos y mapa) y una lista de definiciones `<dl>`. Si
falta el teléfono se escribe «Sin teléfono»; si falta otro dato, «—» (pipe `dato`). El logo de la cabecera
(`routerLink="/"`) vuelve al inicio, y hay migas de pan y los botones «Atrás» (`Location.back()`), «Anterior» y «Siguiente» (`Router.navigate()`).

### Paso 7. Paginación

```bash
npm install ngx-pagination
```

- `NgxPaginationModule` en los `imports` del componente.
- El pipe `paginate` en el `@for` y `<pagination-controls>` debajo de la tabla.
- La página actual en un signal: `pagina = signal(1)`.
- Cada método que cambia un filtro hace `this.pagina.set(1)`.

```html
<pagination-controls
  (pageChange)="pagina.set($event)"
  previousLabel="Anterior"
  nextLabel="Siguiente"
  [maxSize]="7"
  [responsive]="true"
  [autoHide]="true"
/>
```

```ts
cambiarTexto(valor: string) {
  this.texto.set(valor);
  this.pagina.set(1);
}
```

### Paso 8. Select de municipios

```ts
todosLosMunicipios = computed(() =>
  unicosOrdenados(this.restaurantes().map((r) => r.municipality)),
);
```

```ts
// texto.ts
export function unicosOrdenados(valores: (string | undefined)[]): string[] {
  const mapa = new Map<string, string>();
  for (const v of valores) {
    const limpio = (v ?? '').trim();
    if (!limpio) continue;
    const clave = normalizar(limpio);          // «BILBAO» y «Bilbao» → «bilbao»
    const actual = mapa.get(clave);
    if (!actual || (enMayusculas(actual) && !enMayusculas(limpio))) {
      mapa.set(clave, limpio);                 // se queda «Bilbao»
    }
  }
  return [...mapa.values()].sort((a, b) => a.localeCompare(b));
}
```

`new Set(array)` elimina repetidos idénticos, pero «BILBAO» y «Bilbao» son textos distintos y
quedarían los dos. Por eso usamos un `Map` cuya clave es el texto en minúsculas: así son **uno**.
`localeCompare` ordena bien las tildes (Álava va con la A).

### Paso 9. Dos select encadenados

```ts
territorios = computed(() => territoriosUnicos(this.restaurantes().map((r) => r.territory)));

municipios = computed(() => {
  const t = this.territorio();
  if (!t) return this.todosLosMunicipios();
  return unicosOrdenados(
    this.restaurantes()
      .filter((r) => mismoTerritorio(r.territory, t))
      .map((r) => r.municipality),
  );
});

cambiarTerritorio(valor: string) {
  this.territorio.set(valor);
  this.municipio.set('');   // un municipio de otro territorio no es válido
  this.pagina.set(1);
}
```

Un solo Bizkaia y un solo Gipuzkoa (comparando en minúsculas y por contenido):

```ts
export function mismoTerritorio(a: string | undefined, b: string | undefined): boolean {
  const x = normalizar(a);
  const y = normalizar(b);
  if (!x || !y) return false;
  return x.includes(y) || y.includes(x);   // «gipuzkoa gipuzkoa» contiene «gipuzkoa»
}

export function territoriosUnicos(valores: (string | undefined)[]): string[] {
  // Más cortos primero y, a igual longitud, el que no está en mayúsculas
  const candidatos = [...new Set(valores.map((v) => (v ?? '').trim()).filter((v) => v))].sort(
    (a, b) => a.length - b.length || Number(enMayusculas(a)) - Number(enMayusculas(b)),
  );
  const resultado: string[] = [];
  for (const t of candidatos) {
    if (!resultado.some((r) => mismoTerritorio(r, t))) resultado.push(t);
  }
  return resultado.sort((a, b) => a.localeCompare(b));
}
```

Resultado: `Araba/Álava`, `Bizkaia`, `Gipuzkoa`. El territorio vacío no aparece. Al elegir
Bizkaia se cuentan también los `BIZKAIA` (con el archivo del profesor: 211 + 1 = 212).

En la plantilla, cada select usa `[ngModel]="territorio()"` y
`(ngModelChange)="cambiarTerritorio($event)"` (con `FormsModule`), así que siempre refleja el
valor del signal (por ejemplo, al vaciar el municipio o al volver del detalle).

### Paso 10. Web en una pestaña nueva

```ts
web = computed(() => {
  const w = (this.restaurante()?.web ?? '').trim();
  if (!w) return '';
  return /^https?:\/\//i.test(w) ? w : `https://${w}`;   // por si falta el protocolo
});

abrirWeb() {
  window.open(this.web(), '_blank', 'noopener');
}
```

```html
@if (web()) {
  <button type="button" class="btn btn-danger" (click)="abrirWeb()">🌐 Visitar la web</button>
}
```

### Paso 11. Ubicación en Google Maps

```ts
coordenadas = computed(() => {
  const r = this.restaurante();
  const lat = (r?.latwgs84 ?? '').trim();
  const lon = (r?.lonwgs84 ?? '').trim();
  return lat && lon ? `${lat},${lon}` : '';
});

abrirMapa() {
  window.open(`https://www.google.com/maps/search/?api=1&query=${this.coordenadas()}`, '_blank', 'noopener');
}
```

El botón solo aparece con `@if (coordenadas())`.

### Paso 12. Restaurante al azar

```ts
alAzar() {
  const t = this.territorio();
  const lista = t
    ? this.restaurantes().filter((r) => mismoTerritorio(r.territory, t))
    : this.restaurantes();
  if (lista.length === 0) return;
  const indice = Math.floor(Math.random() * lista.length); // entero entre 0 y length - 1
  this.router.navigate(['/detalle', lista[indice].id]);
}
```

`Math.random()` da un número en [0, 1). Multiplicado por `length` da [0, length), y
`Math.floor` lo convierte en un entero entre 0 y `length - 1`.

---

## Aportaciones personales

- **Restaurante al azar** (paso 12), respetando el territorio elegido.
- **Orden por nombre**: pulsando en la cabecera «Nombre» se alterna ascendente ▲,
  descendente ▼ y sin orden.
- **Comentarios** de cada restaurante, con formulario validado, guardados en `localStorage`.
- **Búsqueda por nombre** con botón o Enter.
- **Alojamientos rurales** con otra API de Open Data Euskadi y selects encadenados.
- **Filtro por tipo** (Restaurante, Sidrería, Asador…), con un select que se genera de los datos.
- **Filtro por estrellas Michelin** (interruptor) y estrellas ★ en la tabla y en el detalle;
  soles Repsol ☀ en el detalle.
- **Conservar los filtros al volver del detalle**: los filtros, el orden y la página se guardan
  en `localStorage` con un `effect` (servicio `FiltrosGuardados`) y se recuperan al crear el componente (también tras F5).
- **Mapa integrado** en la página de detalle (iframe de Google Maps; la URL se marca como
  segura con `DomSanitizer.bypassSecurityTrustResourceUrl`).
- **Botón «Quitar filtros»** y número «X restaurantes de Y» cuando hay filtros.
- **Diseño adaptable**: en móvil se ocultan las columnas Territorio y Tipo
  (`d-none d-md-table-cell`), los filtros se apilan y la paginación es `responsive`.
- Estados de **carga** (spinner) y **error** (json-server apagado o id que ya no existe).
- Enlaces `tel:` y `mailto:` en el detalle, migas de pan y título de la pestaña por ruta.

---

## Comprobaciones

Probado en Chromium con json-server y `ng serve` (con nuestro archivo y con una copia en la
que se introdujeron `BIZKAIA`, `GIPUZKOA`, `Gipuzkoa Gipuzkoa`, un territorio vacío y
`BILBAO`, para simular el archivo del profesor):

- [x] En la consola: `Restaurantes cargados: 600` (711 con el archivo del profesor).
- [x] Al inicio, todos los restaurantes, paginados de 15 en 15; el número cambia con los filtros.
- [x] Escribiendo «GETXO» o «getxo» aparecen solo los restaurantes de Getxo.
- [x] En el select de territorios, solo tres territorios; eligiendo Bizkaia se incluye el
      `BIZKAIA` y solo aparecen municipios de Bizkaia; «Bilbao» aparece una sola vez.
- [x] Estando en la página 3, al cambiar un filtro se vuelve a la página 1.
- [x] Al cambiar el territorio, el municipio se vacía.
- [x] Pulsando F5 en el detalle, la página funciona; el logo vuelve al inicio.
- [x] La web y el mapa se abren en una pestaña nueva, y los botones no aparecen cuando no
      hay datos.
- [x] El restaurante al azar respeta el territorio elegido (5 de 5 en Gipuzkoa).

---

## Resumen para el examen

**Crear y configurar**
- `ng new nombre --style=css --ssr=false`.
- `provideHttpClient()` en `app.config.ts` para usar `HttpClient`.
- `provideRouter(routes, withComponentInputBinding())` para recibir parámetros de ruta con `input()`.
- Bootstrap: CDN en `index.html` o `npm install bootstrap` + `angular.json → styles`.

**json-server**
- Necesita un objeto raíz: cada propiedad es un recurso (`{ "locations": [...] }` → `/locations`).
- `GET /locations` (todos) y `GET /locations/:id` (uno). Si no hay `id`, json-server 1.x los
  genera y cambian al reiniciar: no guardarlos.
- Lo que hay en `public/` se copia a `dist/` con `ng build`.

**Interfaz**
- quicktype genera la interfaz desde el JSON; revisar a mano.
- Campo que puede faltar → opcional: `phone?: string`.

**Servicio**
- `@Service()` (Angular 22; antes `@Injectable({ providedIn: 'root' })`), `inject(HttpClient)`.
- Los métodos devuelven `Observable<T>`: `this.http.get<T>(url)`. No se hace nada hasta
  que alguien hace `subscribe`.

**Componente con signals (zoneless)**
- `signal(valorInicial)`, leer con `s()`, cambiar con `s.set(v)`.
- `computed(() => ...)`: valor derivado que se recalcula solo (lista filtrada, número, selects).
- `effect(() => ...)`: efectos secundarios cuando cambian signals (pedir datos, `localStorage`).

**Filtros**
- `filter()` para quedarse con los que cumplen; `find()` para uno.
- Sin distinguir mayúsculas: comparar `toLowerCase()`; buscar texto con `includes()`.
- Sin repetir: `new Set(array)` (o `Map` con clave en minúsculas si hay mayúsculas distintas).
- Ordenar con tildes: `sort((a, b) => a.localeCompare(b))`.
- Selects encadenados: el segundo es un `computed` que depende del primero; al cambiar el
  primero, vaciar el segundo.

**Rutas**
- `{ path: 'detalle/:id', component: ... }`, enlaces con `[routerLink]="['/detalle', r.id]"`.
- Parámetro: `input.required<string>()` (con `withComponentInputBinding`) o
  `inject(ActivatedRoute).snapshot.paramMap.get('id')`.
- Navegar desde código: `inject(Router).navigate(['/detalle', id])`.
- `<router-outlet />` en `app.html`.

**Paginación (ngx-pagination)**
- `NgxPaginationModule` en `imports`.
- `@for (x of lista | paginate: { itemsPerPage: 15, currentPage: pagina() }; track x.id)`.
- `<pagination-controls (pageChange)="pagina.set($event)" />`.
- Al cambiar un filtro → `pagina.set(1)`.

**Otros**
- Pestaña nueva: `window.open(url, '_blank')`.
- Google Maps: `https://www.google.com/maps/search/?api=1&query=LAT,LON`.
- Mostrar solo si hay dato: `@if (dato) { ... }`.
- Entero al azar entre 0 y n-1: `Math.floor(Math.random() * n)`.

---

## Dónde está cada tema de las presentaciones

| Presentación | Tema | Dónde se ve |
| --- | --- | --- |
| Pipes | `date` en castellano y euskera (`main.ts`, `LOCALE_ID`) | `inicio.html` |
| Pipes | `uppercase`, `number`, `slice` | detalle, lista y alojamientos |
| Pipes | Pipes propios, con argumentos y encadenados | `pipes/`; `{{ r.restorationType \| dato \| uppercase }}` |
| Enrutamiento | `routerLinkActive`, `title`, `loadComponent` | `app.html`, `app.routes.ts` |
| Enrutamiento | Redirección y página 404 | `app.routes.ts`, `no-encontrada/` |
| Enrutamiento | `:id` con `input()`, `Router.navigate()`, `Location.back()` | `restaurante-detalle.ts` |
| Filtros | `filter()`, `some()`, `toLowerCase()`, `includes()` | lista, `comentarios.ts`, `texto.ts` |
| Filtros | `#busqueda` con botón y con Enter | búsqueda por nombre |
| Filtros | `signal` + `computed()` mientras se escribe | búsqueda por municipio |
| Filtros | `subscribe` con `next` y `error` | lista, detalle, alojamientos |
| Filtros | `localStorage` + JSON dentro de un servicio | `comentarios.ts`, `filtros.ts` |
| Filtros | `#f="ngForm"`, `required`, `minlength`, `email`, `resetForm()` | `comentarios/` |
| Paginación | `Set`, `localeCompare`, normalizar textos | `texto.ts` |
| Paginación | Selects encadenados y volver a la página 1 | lista y alojamientos |
| Paginación | ngx-pagination, `window.open`, Maps, azar | lista y detalle |
| Despliegue | `environments` | `src/environments/`, `restaurantes.ts` |
| Despliegue | `_redirects` | `public/_redirects` |

Los pasos para publicar la aplicación están en [DESPLIEGUE.md](DESPLIEGUE.md).
