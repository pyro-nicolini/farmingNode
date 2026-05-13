# Generator Runtime

Esta carpeta es la fuente de verdad del generador actual.

El runtime HTTP ya no contiene la logica de generacion directamente en `server.js`.
Ahora la app se arma asi:

- `server.js`: bootstrap HTTP.
- `src/app.js`: construccion de la app Express.
- `src/generator/http`: rutas y servicio del generador.
- `src/generator/modules`: metadata y resolucion de modulos.
- `src/generator/builders`: archivos exportados.
- `src/generator/templates`: assets HTML y JS generados.
- `src/generator/utils`: helpers internos del generador.

## Responsabilidades

- `modules/registry.js`: metadata de modulos CRUD y sistema.
- `modules/selection.js`: resolucion de dependencias y filtrado runtime.
- `builders/sql.builder.js`: SQL, vistas, constraints y reglas de negocio.
- `builders/docs.builder.js`: `docs.json`, `docs.html` y config publica de modulos.
- `builders/tests.builder.js`: suite generada de Jest + Supertest.
- `builders/package.builder.js`: `package.json` y `README.md` del backend exportado.
- `builders/backend-files.builder.js`: mapa completo del backend exportado.
- `builders/frontend-files.builder.js`: frontend minimo exportado.
- `templates/admin.template.js`: panel admin generado.
- `http/service.js`: orquestacion de la generacion y escritura a `generated/`.
- `http/router.js`: endpoint `POST /api/generate`.

## Nota de arquitectura

El codigo heredado del runtime anterior fue movido a `legacy/src/`.
Ese contenido ya no forma parte del runtime principal del generador actual y se conserva solo para comparacion o eliminacion futura.
