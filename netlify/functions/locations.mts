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

export default function locations(request: Request, context: Context): Response {
  if (request.method !== 'GET') {
    return Response.json(
      { error: 'Method not allowed' },
      { status: 405, headers: { Allow: 'GET' } },
    );
  }

  const { pathname } = new URL(request.url);
  if (pathname === '/locations' || pathname === '/locations/') {
    return Response.json(
      catalog.locations.map((location) => ({ ...location, id: locationId(location) })),
    );
  }

  const { id } = context.params;
  const location = id && catalog.locations.find((candidate) => locationId(candidate) === id);
  return location
    ? Response.json({ ...location, id })
    : Response.json({ error: 'Restaurant not found' }, { status: 404 });
}

export const config: Config = {
  path: ['/locations', '/locations/:id'],
};
