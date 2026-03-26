# ETAP 1: Budowanie (Build)
FROM node:20-alpine AS builder

WORKDIR /app

# Kopiujemy pliki definicji zależności
COPY package*.json ./
COPY tsconfig.json ./
COPY .env ./

# Instalujemy WSZYSTKIE zależności (w tym TypeScript)
RUN npm install

# Kopiujemy kod źródłowy
COPY src ./src

# Kompilujemy TypeScript do JavaScript (do folderu /dist)
RUN npm run build

# ETAP 2: Produkcja (Runner)
FROM node:20-alpine AS runner

WORKDIR /app

# Ustawiamy zmienną środowiskową na production
ENV NODE_ENV=production

# Kopiujemy tylko pliki niezbędne do uruchomienia zależności produkcyjnych
COPY package*.json ./

# Instalujemy TYLKO zależności produkcyjne (pominie tsc, @types itp.)
RUN npm install --only=production

# Kopiujemy skompilowany kod z poprzedniego etapu
COPY --from=builder /app/dist ./dist

# Bezpieczeństwo: Nie uruchamiaj aplikacji jako root
USER node

# Port (używany przez API, Worker go ignoruje, ale nie przeszkadza)
EXPOSE 3000

# Domyślna komenda (nadpisywana w docker-compose.yml)
CMD ["node", "dist/producer.js"]