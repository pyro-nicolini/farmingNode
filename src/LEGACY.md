# Legacy Map

El runtime principal del generador actual usa:

- `server.js`
- `src/app.js`
- `src/generator/**`
- `public/**`

El codigo legado fue movido a:

- `legacy/src/controllers`
- `legacy/src/middlewares`
- `legacy/src/models`
- `legacy/src/routes`
- `legacy/src/services`
- `legacy/src/utils`

## Por que siguen aqui

Se conservan para facilitar comparacion y migracion incremental.
No deberian usarse como base para nuevas funcionalidades del generador actual.

## Regla practica

Si una mejora es del generador actual, debe entrar en `src/generator/**` o `src/app.js`.
