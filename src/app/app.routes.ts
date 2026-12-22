import { Routes } from '@angular/router';

// loadComponent: cada página se descarga solo cuando se visita (carga diferida)
export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./inicio/inicio').then((m) => m.Inicio),
    title: 'Inicio · Turismo en Euskadi',
  },
  {
    path: 'restaurantes',
    loadComponent: () =>
      import('./restaurante-lista/restaurante-lista').then((m) => m.RestauranteLista),
    title: 'Restaurantes de Euskadi',
  },
  {
    path: 'detalle/:id',
    loadComponent: () =>
      import('./restaurante-detalle/restaurante-detalle').then((m) => m.RestauranteDetalle),
    title: 'Detalle del restaurante',
  },
  {
    path: 'alojamientos',
    loadComponent: () => import('./alojamientos/alojamientos').then((m) => m.Alojamientos),
    title: 'Alojamientos rurales de Euskadi',
  },
  // Redirección: /inicio lleva a la página principal
  { path: 'inicio', redirectTo: '', pathMatch: 'full' },
  // Cualquier otra dirección: página 404. Siempre la última, porque el orden importa
  {
    path: '**',
    loadComponent: () => import('./no-encontrada/no-encontrada').then((m) => m.NoEncontrada),
    title: 'Página no encontrada',
  },
];
