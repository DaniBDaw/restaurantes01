# restaurantes01 · Restaurantes de Euskadi

Aplicación Angular (v22, zoneless, componentes standalone) con los restaurantes, asadores,
sidrerías, bodegas y bares de pintxos de Open Data Euskadi.

## Cómo arrancar el proyecto

```bash
npm install                 # instala dependencias (node_modules no va en el zip)

# Terminal 1: la API con json-server (http://localhost:3000/locations)
npm run api                 # = npx json-server public/restaurantes.json

# Terminal 2: la aplicación (http://localhost:4200)
npx ng serve
```

Si tenéis el `restaurantes.json` del profesor, sustituid `public/restaurantes.json` por él,
manteniendo el formato `{ "locations": [...] }`.

## API en Netlify

Netlify ejecuta la API bajo demanda. La aplicación usa las rutas de lectura `/locations` y
`/locations/:id` del mismo sitio; no hace falta arrancar `npm run api` en Netlify. En
local (`ng serve`) la aplicación usa json-server: la URL se elige en `src/environments`.

La documentación del despliegue en producción está en [DESPLIEGUE.md](DESPLIEGUE.md).

La documentación completa del reto (pasos, respuestas y resumen para el examen) está en
[DOCUMENTACION.md](DOCUMENTACION.md).
