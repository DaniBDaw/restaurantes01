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
    // Los pipes date y number usan el formato castellano por defecto
    { provide: LOCALE_ID, useValue: 'es' },
  ],
};
