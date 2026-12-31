# Node.js v24.22.3 LTS; Docker Official Image multi-platform index
FROM docker.io/library/node:24.22.3-bookworm-slim@sha256:873f586f3794f52281bd039bf02c048a0be08fde619338f9941bad1eb6b34530 AS build

WORKDIR /src
RUN corepack enable && corepack prepare pnpm@11.9.0 --activate
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

FROM docker.io/nginxinc/nginx-unprivileged:1.30.6-alpine3.24-slim@sha256:5d8bb9437d74a600ec5dbf90c035451c724dc33eac8d3a71078f6f8612c345f6

# Base image is pinned by digest, so apply Alpine OS patches (nginx/musl/zlib CVEs) on every build.
# The image pins nginx=<ver> in /etc/apk/world; `apk add nginx` drops the pin so Alpine's patched nginx installs.
# Must stay BEFORE the COPY steps: swapping the nginx package deletes the files it owned in /usr/share/nginx/html.
USER root
RUN apk add --no-cache nginx && apk upgrade --no-cache

COPY --from=build --chown=101:101 /src/dist /usr/share/nginx/html
COPY --chown=101:101 docker/server.conf /etc/nginx/conf.d/default.conf
COPY --chmod=0555 docker/19-validate-runtime-config.sh /docker-entrypoint.d/19-validate-runtime-config.sh
COPY --chown=101:101 public/config.template.js /etc/nginx/templates/config.js.template

ENV NGINX_ENVSUBST_TEMPLATE_DIR=/etc/nginx/templates \
    NGINX_ENVSUBST_OUTPUT_DIR=/tmp/runtime-config \
    PUBLIC_SITE_URL=""

USER 101:101
EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 \
    CMD ["wget", "-q", "-O", "/dev/null", "http://127.0.0.1:8080/"]
