# Ejemplo de Dockerfile para despliegue en Render o local
FROM node:20
WORKDIR /app
COPY package.json ./
COPY pnpm-lock.yaml* ./
RUN corepack enable && (pnpm install --prod || npm install --production)
COPY . .
EXPOSE 3000
CMD ["node", "index.js"]
