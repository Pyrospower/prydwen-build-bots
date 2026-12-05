FROM oven/bun:1.4.5-alpine AS base
WORKDIR /app

FROM base AS dependencies
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production --omit peer

FROM base
ENV NODE_ENV=production
COPY --from=dependencies /app/node_modules ./node_modules
COPY src ./src
USER bun
ENTRYPOINT ["bun"]
CMD ["src/index.ts"]
