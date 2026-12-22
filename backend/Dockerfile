FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci

COPY . .

RUN DATABASE_URL=postgresql://build:build@localhost:5432/build npx prisma generate

ENV NODE_ENV=production

EXPOSE 4000 1234

CMD ["sh", "-c", "npx prisma migrate deploy && npx tsx src/server.ts"]
