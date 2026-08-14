# Single-service production image: Express API + built SPA in backend/public

FROM node:20-slim AS build
WORKDIR /app

# Root deps (frontend)
COPY package.json bun.lockb ./
RUN npm install

# Backend deps
COPY backend/package.json backend/package.json
RUN npm --prefix backend install

# Build everything
COPY . .
RUN npm run build:full

FROM node:20-slim AS runtime
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=4000

# Bring runtime dependencies + compiled output
COPY --from=build /app/backend/node_modules backend/node_modules
COPY --from=build /app/backend/package.json backend/package.json
COPY --from=build /app/backend/dist backend/dist
COPY --from=build /app/backend/public backend/public
COPY --from=build /app/backend/sql backend/sql

EXPOSE 4000

CMD ["node", "backend/dist/index.js"]
