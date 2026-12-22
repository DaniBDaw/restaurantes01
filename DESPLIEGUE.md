# Despliegue en producción · restaurantes01

- Repositorio: https://github.com/DaniBDaw/restaurantes01
- Web publicada: https://restaurantes01.netlify.app
- Servicio: Netlify (hosting gratuito para sitios estáticos)

## 1. De desarrollo a producción

| | Desarrollo | Producción |
| --- | --- | --- |
| Comando | `ng serve` | `ng build` |
| Restaurantes | json-server, en `http://localhost:3000` | Función de Netlify, en el mismo dominio |
| Alojamientos | `proxy.conf.json` | `public/_redirects` |
| Archivo de entorno | `environment.development.ts` | `environment.ts` |

json-server es solo para desarrollo y Netlify no lo ejecuta. Por eso, en producción los
restaurantes los devuelve una función: `netlify/functions/locations.mts`. Responde a las mismas
rutas, `/locations` y `/locations/:id`, así que el código de Angular no cambia.

## 2. URL de la API: archivos de entorno

```ts
// src/environments/environment.development.ts (ng serve)
export const environment = {
  apiUrl: 'http://localhost:3000',
};
```

```ts
// src/environments/environment.ts (ng build)
export const environment = {
  apiUrl: '', // la API está en el mismo dominio que la web
};
```

El servicio usa la que toque, sin cambiar nada al publicar:

```ts
private readonly url = `${environment.apiUrl}/locations`;
```

`angular.json` cambia un archivo por otro en desarrollo (`fileReplacements`).

## 3. Rutas de Angular: `_redirects`

Es una SPA: solo existe `index.html`. Si se pulsa F5 en `/restaurantes`, el navegador pide ese
archivo al servidor, que no lo tiene, y devuelve 404. La solución es devolver siempre
`index.html` y que Angular cargue la ruta.

`public/_redirects` (se copia a `dist` al hacer `ng build`):

```
/api/alojamientos  https://opendata.euskadi.eus/contenidos/ds_recursos_turisticos/alojamientos_rurales_euskadi/opendata/alojamientos.json  200!
/*  /index.html  200
```

- La primera línea lleva la segunda API a Open Data Euskadi. Para el navegador es el mismo
  dominio, así que no hay problemas de CORS.
- La segunda es la regla general. Va la última porque se usa la primera que coincide.

## 4. Crear el build

```bash
npm install
npx ng build
```

Se crea `dist/restaurantes01/browser`, que es lo que se publica. Cada página sale en su propio
archivo (*Lazy chunk files*) por la carga diferida de `app.routes.ts`:

```ts
{
  path: 'alojamientos',
  loadComponent: () => import('./alojamientos/alojamientos').then((m) => m.Alojamientos),
  title: 'Alojamientos rurales de Euskadi',
},
```

## 5. Publicar en Netlify

1. Subir el proyecto a GitHub (`git add .`, `git commit`, `git push`).
2. En Netlify, crear un proyecto importando el repositorio de GitHub.
3. Netlify lee la configuración de `netlify.toml`:

   ```toml
   [build]
     command = "npm run build"
     publish = "dist/restaurantes01/browser"
   ```

4. Cada `git push` a la rama de producción vuelve a publicar la web.
5. En la configuración del proyecto (*Visitor access*), dejar la web como **pública**. Si es
   privada, a los visitantes les pide iniciar sesión en Netlify.

No sirve arrastrar solo la carpeta `browser`: la función no se subiría y no habría restaurantes.

El plan gratuito tiene un límite de créditos y cada despliegue gasta: conviene probar antes en
local.

## 6. localStorage en producción

localStorage es distinto en cada dominio: los filtros y comentarios guardados en
`localhost:4200` no aparecen en la web de Netlify. No se guarda ningún id.

## 7. Comprobaciones después de publicar

Abrir la web en una ventana de incógnito:

- [ ] Se ve sin iniciar sesión.
- [ ] `/locations` devuelve los restaurantes.
- [ ] Se abre `/restaurantes` directamente y funciona con F5.
- [ ] El detalle de un restaurante funciona con F5.
- [ ] `/alojamientos` carga los datos.
- [ ] Una dirección que no existe muestra la página 404.
- [ ] Un comentario sigue ahí después de F5.
