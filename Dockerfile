# ==========================================
# Booking Frontend — Dockerfile v1.0
# React/Vite + Nginx | AWS Fargate Graviton (ARM64)
# Platform: linux/arm64 (all environments)
#
# Build per environment:  
#   docker buildx build --build-arg BUILD_COMMAND=build:dev --load -t booking-fe:dev .
#   docker buildx build --build-arg BUILD_COMMAND=build:staging --load -t booking-fe:staging .
#   docker buildx build --build-arg BUILD_COMMAND=build:prod --load -t booking-fe:prod .
#
# Run locally:
#    docker run -d --name booking-fe -p 8080:8080 booking-fe:dev
# ==========================================

ARG NODE_VERSION=22
ARG NGINX_VERSION=1.27
ARG RUNTIME_PLATFORM=linux/arm64

# ==========================================
# STAGE 1: DEPENDENCIES (cached until lock file changes)s
# ==========================================
FROM --platform=$BUILDPLATFORM node:${NODE_VERSION}-alpine AS deps

WORKDIR /app

COPY package.json package-lock.json* yarn.lock* pnpm-lock.yaml* ./

RUN if [ -f pnpm-lock.yaml ]; then \
      corepack enable pnpm && pnpm install --frozen-lockfile; \
    elif [ -f yarn.lock ]; then \
      yarn install --frozen-lockfile; \
    elif [ -f package-lock.json ]; then \
      npm ci --legacy-peer-deps; \
    else \
      echo "WARNING: No lock file found. Falling back to npm install..." \
      && npm install --legacy-peer-deps; \
    fi

# ==========================================
# STAGE 2: BUILD
# ==========================================
FROM deps AS build

# npm script from CI/CD
# Examples:
#   build
#   build:dev
#   build:staging
#   build:prod
ARG BUILD_COMMAND=build

COPY . .

# Vite --mode sẽ tự load file .env.{BUILD_ENV} tương ứng
RUN if [ "${BUILD_COMMAND}" != "build" ]; then \
      npm run ${BUILD_COMMAND}; \
    else \
      npm run build; \
    fi

# ==========================================
# STAGE 3: RUNTIME — Nginx serving static files
# ==========================================
FROM --platform=${RUNTIME_PLATFORM} nginx:${NGINX_VERSION}-alpine-slim AS runtime

LABEL org.opencontainers.image.title="booking-frontend" \
      org.opencontainers.image.description="NLG booking Frontend — React/Vite" \
      org.opencontainers.image.version="1.0.0" \
      org.opencontainers.image.architecture="arm64"

# Timezone
ENV TZ=Asia/Ho_Chi_Minh

# Static files
RUN rm -rf /usr/share/nginx/html/*
COPY --from=build /app/build /usr/share/nginx/html

# Nginx config
COPY nginx.conf /etc/nginx/nginx.conf

# Non-root nginx setup
RUN rm -f /etc/nginx/conf.d/default.conf \
    && mkdir -p \
      /var/cache/nginx \
      /var/log/nginx \
      /tmp/client_temp \
      /tmp/proxy_temp \
      /tmp/fastcgi_temp \
      /tmp/uwsgi_temp \
      /tmp/scgi_temp \
    && touch /tmp/nginx.pid \
    && chown -R nginx:nginx \
      /var/cache/nginx \
      /var/log/nginx \
      /tmp/client_temp \
      /tmp/proxy_temp \
      /tmp/fastcgi_temp \
      /tmp/uwsgi_temp \
      /tmp/scgi_temp \
      /tmp/nginx.pid \
      /usr/share/nginx/html

# Writable volumes for read-only root filesystem (ECS)
VOLUME ["/tmp", "/var/cache/nginx", "/var/log/nginx"]

USER nginx

EXPOSE 8080

HEALTHCHECK --interval=30s \
            --timeout=5s \
            --start-period=10s \
            --retries=3 \
            CMD wget --spider -q http://localhost:8080/health || exit 1

CMD ["nginx", "-g", "daemon off;"]
