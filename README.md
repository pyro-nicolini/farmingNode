# Generador Modular

Generador de proyectos Express con PostgreSQL, CRUD por modulo y documentacion modular propia.

## Estado actual

- La fuente de verdad para exportar modulos vive en `src/models/*.model.js`.
- El generador arma rutas, SQL y documentacion segun `selectedModules`.
- La documentacion exportada ya no depende de Swagger.
- Cada backend generado incluye:
  - `public/docs.html`
  - `public/docs.json`
  - `sql/schema.sql`
  - `src/routes/*` solo para los modulos activos

## Modulos soportados hoy

- `customers`
- `products`

Para agregar un modulo nuevo, primero hay que sumarlo al registry mediante un archivo `src/models/<modulo>.model.js` valido.

## Uso

1. Instala dependencias del generador:

```bash
npm install
```

2. Levanta la app del generador:

```bash
npm run dev
```

3. Abre la UI en `http://localhost:3000`.

4. Selecciona el tipo de proyecto, configura PostgreSQL y marca los modulos que quieres exportar.

## Resultado del backend exportado

Cada backend generado incluye:

- `npm run setup`
  - crea la base si no existe
  - aplica el schema segun los modulos activos
- `npm run dev`
  - levanta la API
- `npm run kill:db`
  - elimina la base de desarrollo

Documentacion del proyecto generado:

- HTML: `http://localhost:<PORT>/docs`
- JSON: `http://localhost:<PORT>/docs.json`

## Notas

- El generador ya no escribe `generator.config.json`.
- Los backends generados incluyen `.gitignore` por defecto.
- El `.env` del proyecto exportado se personaliza con los datos ingresados en el formulario.
