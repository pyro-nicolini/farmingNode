# Docker de la app generadora actual.
# Esta imagen levanta la UI y la API del generador que corre en server.js.
FROM node:20

WORKDIR /app

COPY package.json ./
COPY pnpm-lock.yaml* ./

RUN corepack enable && (pnpm install --prod || npm install --production)

COPY . .

EXPOSE 3000

CMD ["node", "server.js"]
