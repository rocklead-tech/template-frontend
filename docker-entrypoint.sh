#!/bin/sh
set -e

# A plataforma (ex.: Railway) injeta PORT; sem ela (docker local), 8080.
PORT="${PORT:-8080}"
export PORT

echo "Starting nginx on port $PORT"

# Só ${PORT} é trocado: as variáveis do próprio nginx ($uri, $host...) ficam como estão.
envsubst '${PORT}' < /etc/nginx/nginx.conf.template > /etc/nginx/nginx.conf

exec nginx -g 'daemon off;'
