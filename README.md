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

Si tenéis el `restaurantes.json` del profesor, sustituid `public/restaurantes.json` por él.

La documentación completa del reto (pasos, respuestas y resumen para el examen) está en
[DOCUMENTACION.md](DOCUMENTACION.md).
