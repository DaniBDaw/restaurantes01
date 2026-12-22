import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import localeEu from '@angular/common/locales/eu';
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// Formatos de fecha y número en castellano y en euskera
registerLocaleData(localeEs);
registerLocaleData(localeEu);

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
