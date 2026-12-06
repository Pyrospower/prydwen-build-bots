FROM oven/bun:1.4.5-alpine AS base
WORKDIR /app

FROM base AS dependencies
COPY package.json bun.lock ./
COPY apps/star-rail/package.json apps/star-rail/
COPY apps/zenless/package.json apps/zenless/
COPY apps/endfield/package.json apps/endfield/
COPY packages/discord-bot/package.json packages/discord-bot/
COPY packages/prydwen/package.json packages/prydwen/
RUN bun install --linker hoisted --frozen-lockfile --production --omit peer

FROM base
ENV NODE_ENV=production
COPY --from=dependencies /app ./
COPY apps ./apps
COPY packages ./packages
WORKDIR /app/apps/star-rail
USER bun
ENTRYPOINT ["bun"]
CMD ["src/index.ts"]
