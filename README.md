# Generador Modular

Generador de proyectos Express con PostgreSQL, CRUD por modulo, login administrador, documentacion modular propia y tests opcionales con Jest + Supertest.

## Estado Actual

- `server.js` es solo la entrada HTTP del generador.
- La logica principal vive en `src/generator`.
- La documentacion exportada no depende de Swagger.
- Los backends generados pueden incluir tests automatizados segun los modulos activos.
- Los proyectos generados se sobrescriben si ya existen en `generated/`.
- `generated/` esta ignorado por Git porque puede contener `.env` reales.

## Estructura Del Generador

- `src/generator/modules/registry.js`: metadata de modulos CRUD y sistema.
- `src/generator/modules/selection.js`: resolucion de dependencias y filtrado runtime.
- `src/generator/builders/sql.builder.js`: SQL, vistas, constraints y reglas de negocio.
- `src/generator/builders/docs.builder.js`: `docs.json`, `docs.html` y config publica de modulos.
- `src/generator/builders/tests.builder.js`: suite generada de Jest + Supertest.
- `src/generator/builders/backend-files.builder.js`: archivos del backend exportado.
- `src/generator/builders/frontend-files.builder.js`: frontend minimo exportado.
- `src/generator/templates/admin.template.js`: panel admin generado.
- `src/generator/utils/project.js`: helpers de nombres, env y escritura de archivos.

## Modelo Soportado

### Core obligatorio

- `business_settings`
- `customers`
- `categories`
- `payment_methods`
- `communications`

### Dominios activables

- `commercial`: `orders`, `order_items`, `payments`, `sales_documents`
- `ecommerce`: `quotes`, `quote_items`, `carts`, `cart_items`
- `inventory`: `products`, `suppliers`, `purchases`, `inventory_movements`
- `services`: `services`
- `finance_ops`: `expenses`, `tasks`, `documents`, `images`, `addresses`

El generador resuelve dependencias por dominio automaticamente. Por ejemplo, `ecommerce` arrastra `commercial` y requiere catalogo vendible desde `inventory` o `services`.

## Uso

```bash
npm install
npm run dev
```

Luego abre:

```txt
http://localhost:3000
```

## Backend Exportado

Cada backend generado puede incluir:

- `.env` con los valores ingresados en el formulario.
- `.gitignore` propio para no subir secretos.
- `npm run setup`, que crea la DB si no existe y aplica schema.
- `npm run dev`, que levanta la API.
- `npm run kill:db`, que elimina la DB local de desarrollo.
- `public/docs.html` y `public/docs.json`.
- `tests/admin-modules.test.js` si se activa la opcion de tests.

## Tests Exportados

Si la opcion `Tests automatizados con Jest + Supertest` esta activa, el backend generado incluye:

```bash
npm test
```

Ese comando ejecuta `npm run setup` y luego prueba login, usuarios, modulos activos, validaciones minimas y reglas financieras usando `ADMIN_EMAIL` y `ADMIN_PASSWORD` del `.env` generado.

## Seguridad

- No se versionan proyectos generados.
- No se versionan `.env` reales.
- `.env.example` usa placeholders.
- `generated/` y `node_modules/` estan en `.gitignore`.

## Que hace este proyecto realmente

Este repositorio no es el backend CRUD final de negocio.

Es una app que corre en `server.js`, muestra un formulario web en `public/` y genera proyectos dentro de `generated/`.

En otras palabras:

- Este repo = el generador.
- Lo que sale en `generated/` = el backend, frontend o fullstack que quieres crear.

## Como usarlo sin Docker

1. Instala dependencias:

```bash
npm install
```

2. Levanta el generador:

```bash
npm run dev
```

3. Abre:

```txt
http://localhost:3000
```

4. Completa el formulario y genera tu proyecto.

5. Entra al proyecto creado dentro de `generated/`.

## Como usar Docker aqui

Docker en este repo sirve para correr el generador de forma aislada, sin instalar Node manualmente en tu maquina.

Hoy Docker no es obligatorio porque esta app generadora:

- no necesita PostgreSQL para funcionar,
- no se conecta a una DB,
- no ejecuta autenticacion real en runtime,
- solo genera archivos.

### Opcion 1: levantar el generador con Docker Compose

```bash
docker compose up --build
```

Luego abre:

```txt
http://localhost:3000
```

### Opcion 2: build y run manual

```bash
npm run docker:build
npm run docker:run
```

Tambien puedes usar los comandos Docker directos:

```bash
docker build -t project-generator .
docker run --rm -p 3000:3000 project-generator
```

## Entonces para que serviria PostgreSQL y Docker extra

PostgreSQL no es para este generador.

PostgreSQL es para los proyectos backend que el generador exporta.

Flujo mental correcto:

- Primero corres este repo para generar un proyecto.
- Despues entras al backend generado.
- Recien ahi configuras PostgreSQL, `.env`, `npm run setup` y `npm run dev`.

## Flujo recomendado para aprender

### Paso 1: entender el generador

Ejecuta este repo y prueba:

- `backend`
- `frontend`
- `fullstack`

con distintos dominios.

### Paso 2: generar un backend pequeno

Te recomiendo empezar con:

- core base
- `inventory`
- `finance_ops`

sin meter todavia `commercial` ni `ecommerce`.

Eso te deja una salida mas facil de entender.

### Paso 3: entrar al backend generado

Dentro del backend generado:

```bash
npm install
npm run setup
npm run dev
```

Luego visitas:

```txt
http://localhost:4000
http://localhost:4000/docs
http://localhost:4000/docs.json
```

### Paso 4: agregar complejidad

Cuando entiendas el flujo basico, activa:

- `commercial`
- `ecommerce`
- `services`

Ahí empiezas a aprovechar de verdad las dependencias, vistas y reglas de negocio del generador.

## Cuando conviene usar Docker en este repo

Usalo si quieres:

- evitar instalar Node localmente,
- correr siempre el mismo entorno,
- preparar despliegue en un servidor,
- validar que la app levanta limpia desde cero.

No hace falta usarlo si estas desarrollando rapido en tu PC y ya tienes Node instalado.

## Como darle mejores caracteristicas al proyecto

Si quieres que este generador pase de util a solido, estas son las mejores mejoras:

1. Unificar por completo el runtime actual alrededor de `server.js`.
2. Terminar la migracion de `src/generator` y eliminar la duplicacion vieja.
3. Agregar tests del generador, no solo de los backends exportados.
4. Agregar validacion mas fuerte del payload de generacion.
5. Versionar plantillas de salida para evitar regresiones.
6. Crear Docker para los backends generados, no solo para el generador.
7. Separar mejor "codigo del generador" y "plantillas exportadas".

## Estado de limpieza

El runtime actual del generador vive en:

- `server.js`
- `src/app.js`
- `src/generator/**`
- `public/**`

El codigo heredado del runtime antiguo fue movido a:

- `legacy/src/**`

## Mi recomendacion practica

Si estas aprendiendo, no intentes dominar todo junto.

Aprende en este orden:

1. Como levantar el generador.
2. Como generar un backend simple.
3. Como configurar PostgreSQL solo en el backend generado.
4. Como leer `docs.json` y el panel admin generado.
5. Como agregar modulos mas complejos.
