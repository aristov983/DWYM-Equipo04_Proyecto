import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es-UY';
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// Fechas y numeros en espanol de Uruguay (DatePipe, DecimalPipe, etc).
registerLocaleData(localeEs);

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
