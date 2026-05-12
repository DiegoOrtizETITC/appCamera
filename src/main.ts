import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';

import { AppModule } from './app/app.module';

import { defineCustomElements as jeepSqlite } from 'jeep-sqlite/loader';

import { defineCustomElements } from '@ionic/pwa-elements/loader';

async function bootstrap() {

  // Inicializar jeep-sqlite
  jeepSqlite(window);

  // Esperar a que exista el componente
  await customElements.whenDefined('jeep-sqlite');

  // Inicializar PWA Elements
  defineCustomElements(window);

  // Iniciar Angular
  platformBrowserDynamic()
    .bootstrapModule(AppModule)
    .catch(err => console.log(err));
}

bootstrap();