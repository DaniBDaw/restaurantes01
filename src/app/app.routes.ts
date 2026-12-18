import { Routes } from '@angular/router';
import { RestauranteDetalle } from './restaurante-detalle/restaurante-detalle';
import { RestauranteLista } from './restaurante-lista/restaurante-lista';

export const routes: Routes = [
  { path: '', component: RestauranteLista, title: 'Restaurantes de Euskadi' },
  { path: 'detalle/:id', component: RestauranteDetalle, title: 'Detalle del restaurante' },
  { path: '**', redirectTo: '' },
];
