# Build stage: install all deps and build the Astro server into dist/.
FROM node:24-slim AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY src/ src/
COPY static/ static/
COPY astro.config.mjs tsconfig.json ./

RUN npm run build

# Runtime stage: prod deps only + the build output copied from the builder.
FROM node:24-slim

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends fonts-dejavu-core && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY --from=builder /app/dist/ dist/
# The Calibre import script (npm run import) runs from source.
COPY src/ src/
COPY tsconfig.json ./

EXPOSE 3000

CMD ["node", "dist/server/entry.mjs"]
