import { ApplicationConfig, provideBrowserGlobalErrorListeners, LOCALE_ID } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';
import { providePrimeNG } from 'primeng/config';
import { MessageService } from 'primeng/api';
import { routes } from './app.routes';

const CbaoPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50:  '#FDF2EF',
      100: '#F9DDD7',
      200: '#F4BFB3',
      300: '#EDA08E',
      400: '#E3806A',
      500: '#C8614A',
      600: '#B24D38',
      700: '#943C2A',
      800: '#762D1E',
      900: '#581F14',
      950: '#3D1209'
    },
    colorScheme: {
      light: {
        surface: {
          0: '#ffffff',
          50: '#f8f9fa',
          100: '#f3f4f6',
          200: '#e9ecef',
          300: '#dee2e6',
          400: '#ced4da',
          500: '#adb5bd',
          600: '#6c757d',
          700: '#495057',
          800: '#343a40',
          900: '#212529',
          950: '#1a1d20'
        }
      }
    }
  }
});

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(),
    providePrimeNG({
      theme: {
        preset: CbaoPreset,
        options: {
          darkModeSelector: false,
          cssLayer: false
        }
      }
    }),
    MessageService,
    { provide: LOCALE_ID, useValue: 'fr-FR' }
  ]
};
