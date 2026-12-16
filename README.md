# Prydwen Build Bots

Four independent Discord bots, each with its own `/build character:…` command and Discord application. Pom-Pom's Build Desk continues to serve Honkai: Star Rail.

| App             | Example character | Build                                                                                       |
| --------------- | ----------------- | ------------------------------------------------------------------------------------------- |
| `star-rail`     | `aha`             | Relics, ornaments, main stats and endgame targets                                           |
| `zenless`       | `miyabi`          | W-Engine, Drive Discs, stats and build variants                                             |
| `endfield`      | `laevatain`       | Weapon, gear pieces and skill priority                                                      |
| `silver-palace` | `gratia`          | Motive, Implement set, Epiphany, Catalysts, stat and skill priorities, and recommended team |

Use the character slug from the game's Prydwen guide if the display name differs.

For Silver Palace, both `Cinderella` and `ashley` open the same guide. The bot reads Prydwen's build summary on demand and includes the top Motive's refinement when the ranking matches. It skips missing team recommendations and reports when Prydwen marks a build as unpublished.

## Configure a bot

For each game you want to run, copy `.env.example` to `apps/<game>/.env`. Use a separate Discord application for each bot. Set `DISCORD_TOKEN` to its token, `CLIENT_ID` to its application ID, and `GUILD_ID` to the test server ID. Install that application on the server with the `bot` and `applications.commands` scopes.

**Existing Pom-Pom installations:** keep the same Discord application and token. Move your root `.env` to `apps/star-rail/.env` for local development. Compose also accepts the existing root `.env` for the Star Rail service. When upgrading an existing Compose installation, stop the former `bot` service before starting `star-rail` to avoid two processes answering the same interaction.

## Docker Compose

From the repository root, build and start one bot, then register its slash command in the test server:

```sh
docker compose up -d --build star-rail
docker compose run --rm star-rail src/deploy-commands.ts
docker compose logs -f star-rail
```

Replace `star-rail` with `zenless`, `endfield` or `silver-palace` to operate another bot independently. Plain `docker compose up -d` runs Star Rail. Once all four apps have an `.env` file, use `docker compose --profile "*" up -d --build` to run them together.

Each service builds its own image from the root Dockerfile. For example, `docker compose build endfield` passes `APP=endfield` and tags the result as `prydwen-build-bots/endfield`. The image contains the Endfield app, the two shared packages and their production dependencies.

Redeploy commands when the definition changes. To register globally, append `global` to the deployment command. Deployment replaces that application's command list for the selected scope.

## Local development

Install Bun 1.4.5 and Node.js 22.18+ on the 22.x line, 24.11+ on the 24.x line, or 26+ for Vite+. Install the workspace once with `bun install --frozen-lockfile`. Bun runs the bots directly.

```sh
bun --cwd apps/zenless deploy:commands
bun --cwd apps/zenless start
bun run lint
bun run fmt:check
bun run typecheck
bun test
```

The root `bun start` and `bun run deploy:commands` scripts target Star Rail. Use `bun run fmt` to format the workspace. Lint and formatting use the repository's Vite+ CLI and configuration.

## Layout

- `apps/<game>/src/guide.ts` defines the game's Prydwen parser and embed fields.
- `packages/prydwen` fetches and parses HTML and defines the guide interface.
- `packages/discord-bot` handles Discord login, command registration, cooldowns, replies and embed formatting.
