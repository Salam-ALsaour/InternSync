# InternSync web for the self-hosted server: build the static app, then serve it with Caddy (HTTPS + /api proxy).
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Same origin as the API (Caddy proxies /api), so VITE_API_URL stays empty.
# Quick demo sign-in on the login page (CR-13): on, with the hosted passwords in frontend/src/lib/demo.ts;
# DEMO_LOGIN=0 in deploy/.env turns it off, DEMO_PASSWORDS overrides the passwords.
ARG DEMO_LOGIN=1
ARG DEMO_PASSWORDS=
RUN VITE_DEMO_LOGIN="$DEMO_LOGIN" VITE_DEMO_PASSWORDS="$DEMO_PASSWORDS" npm run build

FROM caddy:2.10-alpine
COPY --from=build /app/dist /srv
