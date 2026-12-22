// Pone un id fijo ("1", "2", "3"...) a los restaurantes que no lo tienen.
// Sin esto, json-server inventa ids nuevos cada vez que se arranca, y los
// comentarios guardados en localStorage dejarían de encontrar su restaurante.
// Uso: npm run ids
import { readFileSync, writeFileSync } from 'node:fs';

const archivo = 'public/restaurantes.json';
const datos = JSON.parse(readFileSync(archivo, 'utf8'));

datos.locations = datos.locations.map((r, i) => ({ id: String(i + 1), ...r }));

writeFileSync(archivo, JSON.stringify(datos, null, 2) + '\n');
console.log(`${datos.locations.length} restaurantes con id`);
