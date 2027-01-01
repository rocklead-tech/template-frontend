# Imagem do front: build do Angular + nginx servindo os arquivos estáticos.
# Sem este arquivo, plataformas como o Railway rodam `npm start` (= `ng serve` em localhost) e o proxy não alcança a
# porta: toda requisição volta 502.
# Os testes NÃO rodam aqui (a imagem não tem Chrome): rode `npm run test:ci` antes de publicar ou no CI.

# Stage 1: build do Angular
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# `production` (padrão) usa environment.prod.ts; `development` usa environment.ts (endereços locais).
ARG CONFIGURACAO=production
RUN npx ng build --configuration "$CONFIGURACAO"

# Stage 2: nginx
FROM nginx:alpine
# gettext: envsubst, para o entrypoint trocar ${PORT} no nginx.conf.
RUN apk add --no-cache gettext
# O builder `application` do Angular 17+ põe os arquivos do navegador em dist/<projeto>/browser.
COPY --from=builder /app/dist/frontend-template/browser /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf.template
COPY security-headers.conf /etc/nginx/security-headers.conf
COPY docker-entrypoint.sh /docker-entrypoint.sh
RUN chmod +x /docker-entrypoint.sh
# A plataforma pode injetar PORT; sem ela, 8080 (ver docker-entrypoint.sh).
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null "http://127.0.0.1:${PORT:-8080}/" || exit 1
# CMD próprio: não usa o entrypoint padrão da imagem do nginx (que gera um default.conf por conta própria).
CMD ["/docker-entrypoint.sh"]
