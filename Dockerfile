# syntax=docker/dockerfile:1.10
# Bun builds the site, and the image holds build/ alone: alxia's plugin bundles
# every dependency into build/server/index.js, alxia's server, which runs on
# Bun with no node_modules. Pinned to the Bun version CI runs (1.5.0); bump both together.

# Every dependency, then react-router build: build/client and
# build/server/index.js.
FROM oven/bun:1.5.0 AS build
WORKDIR /app
COPY package.json bun.lock* bunfig.toml ./
RUN --mount=type=secret,id=npm_read,env=NPM_SOFTISTX_READ_TOKEN bun install --frozen-lockfile
COPY . .
RUN bun run build

# The build, run as Bun's own non-root user with the start script's command,
# and --no-install: with no node_modules, Bun would otherwise fetch a package
# the build left out from the registry at startup, where this fails.
# The server listens on PORT (3000) and HOST (0.0.0.0). On Alpine: build/ is
# JavaScript, which runs the same on musl.
FROM oven/bun:1.5.0-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/build ./build
USER bun
EXPOSE 3000
# /health is alxia's liveness probe (200 "ok"), answered before every middleware.
HEALTHCHECK --interval=30s --timeout=3s --start-period=120s --retries=3 \
  CMD wget -q -O /dev/null "http://127.0.0.1:${PORT:-3000}/health" || exit 1
CMD ["bun", "--no-install", "build/server/index.js"]
