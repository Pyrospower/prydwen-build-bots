FROM oven/bun:1.4.5-alpine AS base
ARG APP=star-rail
WORKDIR /app

FROM base AS dependencies
COPY package.json bun.lock ./
COPY apps/${APP}/package.json apps/${APP}/
COPY packages/discord-bot/package.json packages/discord-bot/
COPY packages/prydwen/package.json packages/prydwen/
RUN bun install --filter "@prydwen-build-bots/${APP}" --linker hoisted --frozen-lockfile --production --omit peer

FROM base
ENV NODE_ENV=production
COPY --from=dependencies /app ./
COPY packages/discord-bot/src ./packages/discord-bot/src
COPY packages/prydwen/src ./packages/prydwen/src
COPY apps/${APP}/src ./apps/${APP}/src
WORKDIR /app/apps/${APP}
USER bun
ENTRYPOINT ["bun"]
CMD ["src/index.ts"]
