import { createHash } from 'node:crypto';
import type { Config, Context } from '@netlify/functions';
import catalog from '../../public/restaurantes.json' with { type: 'json' };

type CatalogLocation = (typeof catalog.locations)[number] & { id?: string | number };

function locationId(location: CatalogLocation): string {
  if (location.id != null) return String(location.id);

  return createHash('sha256')
    .update(location.friendlyUrl || JSON.stringify(location))
    .digest('hex')
    .slice(0, 16);
}

// La web puede estar en otro dominio (p. ej., Apache en la máquina virtual): CORS abierto
const headers = { 'Access-Control-Allow-Origin': '*' };

export default function locations(request: Request, context: Context): Response {
  if (request.method !== 'GET') {
    return Response.json(
      { error: 'Method not allowed' },
      { status: 405, headers: { ...headers, Allow: 'GET' } },
    );
  }

  const { pathname } = new URL(request.url);
  if (pathname === '/locations' || pathname === '/locations/') {
    return Response.json(
      catalog.locations.map((location) => ({ ...location, id: locationId(location) })),
      { headers },
    );
  }

  const { id } = context.params;
  const location = id && catalog.locations.find((candidate) => locationId(candidate) === id);
  return location
    ? Response.json({ ...location, id }, { headers })
    : Response.json({ error: 'Restaurant not found' }, { status: 404, headers });
}

export const config: Config = {
  path: ['/locations', '/locations/:id'],
};
