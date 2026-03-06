FROM node:22-alpine
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY tsconfig.json drizzle.config.ts ./
COPY src ./src
COPY test_concurrency.js ./test_concurrency.js 
RUN npm run build

EXPOSE 3001
CMD ["sh", "-c", "npm run db:push && npm run db:seed && node dist/server.js"]
