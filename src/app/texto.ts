// Funciones de ayuda para comparar textos de los datos.

/** Texto sin espacios de sobra y en minúsculas, para comparar. */
export function normalizar(texto: string | undefined | null): string {
  return (texto ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
}

/** true si el texto está todo en mayúsculas (p. ej., «BILBAO»). */
function enMayusculas(texto: string): boolean {
  return texto === texto.toUpperCase() && texto !== texto.toLowerCase();
}

/**
 * Valores sin repetir y ordenados alfabéticamente.
 * «BILBAO» y «Bilbao» se consideran el mismo; se queda el que no está en mayúsculas.
 */
export function unicosOrdenados(valores: (string | undefined)[]): string[] {
  const mapa = new Map<string, string>();
  for (const v of valores) {
    const limpio = (v ?? '').trim();
    if (!limpio) continue;
    const clave = normalizar(limpio);
    const actual = mapa.get(clave);
    if (!actual || (enMayusculas(actual) && !enMayusculas(limpio))) {
      mapa.set(clave, limpio);
    }
  }
  return [...mapa.values()].sort((a, b) => a.localeCompare(b));
}

/**
 * Territorios sin repetir: «Bizkaia» y «BIZKAIA» son uno; «Gipuzkoa» y
 * «Gipuzkoa Gipuzkoa» también (se comparan en minúsculas y por contenido).
 * Se queda el más corto y, a igual longitud, el que no está en mayúsculas.
 */
export function territoriosUnicos(valores: (string | undefined)[]): string[] {
  const candidatos = [...new Set(valores.map((v) => (v ?? '').trim()).filter((v) => v))].sort(
    (a, b) => a.length - b.length || Number(enMayusculas(a)) - Number(enMayusculas(b)),
  );
  const resultado: string[] = [];
  for (const t of candidatos) {
    if (!resultado.some((r) => mismoTerritorio(r, t))) {
      resultado.push(t);
    }
  }
  return resultado.sort((a, b) => a.localeCompare(b));
}

/** true si los dos textos son el mismo territorio (uno contiene al otro). */
export function mismoTerritorio(a: string | undefined, b: string | undefined): boolean {
  const x = normalizar(a);
  const y = normalizar(b);
  if (!x || !y) return false;
  return x.includes(y) || y.includes(x);
}
