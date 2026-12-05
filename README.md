# Pom-Pom's Build Desk

Use `/build character:aha` to see Prydwen's recommended relics, planar ornaments, main stats, and endgame stat targets for Aha. For characters with special characters in their names, use the slug from the Prydwen guide URL.

## Getting started with Bun

1. Run `bun install`.
2. Copy `.env.example` to `.env`. Set `DISCORD_TOKEN` to the bot token, `CLIENT_ID` to the application ID, and `GUILD_ID` to the test server ID.
3. Install the app on your test server with the `bot` and `applications.commands` scopes.
4. Run `bun run deploy:commands` to register the commands on that server, then run `bun start` to connect the bot to Discord.

Redeploy whenever a command definition changes. To register commands globally, run `bun run deploy:commands global`. Each deployment replaces the app's command list for the selected scope.

## Running with Docker Compose

Use the same Discord app and `.env` settings described above. From the repository root, build the image and start the bot:

```sh
docker compose up -d --build
```

Register the commands on your test server when first setting up the bot or after changing a command definition:

```sh
docker compose run --rm bot src/deploy-commands.ts
```

Follow the logs with `docker compose logs -f bot`. To stop and remove the container, run `docker compose down`.

## Project structure

- `src/commands/hsr/build.ts` defines the options, cooldown, and response for `/build`.
- `src/commands/index.ts` holds the command registry shared by the bot and the deployment script. Add new commands here.
- `src/events/` contains the Discord event handlers that `src/index.ts` registers.
- `src/prydwen/build.ts` fetches and parses the character guide.

Run `bun run typecheck`, `bun run lint`, and `bun run fmt:check` to check the project.
