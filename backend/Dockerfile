# Stage 1: Build
FROM node:20-alpine AS builder

WORKDIR /app

# Instalar OpenSSL para Prisma
RUN apk add --no-cache openssl openssl-dev

# Copiar arquivos de dependências
COPY package*.json ./
COPY prisma ./prisma/

# Instalar dependências
RUN npm ci

# Copiar código fonte
COPY . .

# Gerar Prisma Client
RUN npx prisma generate

# Build da aplicação
RUN npm run build

# Stage 2: Production
FROM node:20-alpine

WORKDIR /app

# Instalar OpenSSL para Prisma
RUN apk add --no-cache openssl openssl-dev

# Copiar arquivos necessários do builder
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/tsconfig.json ./tsconfig.json

# Expor porta
EXPOSE 3000

# Script de inicialização  
CMD ["sh", "-c", "npx prisma db push --accept-data-loss && npx ts-node --transpile-only -r tsconfig-paths/register prisma/seed.ts && npm run start:prod"]

