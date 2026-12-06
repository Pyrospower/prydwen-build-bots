import { Client, Events, GatewayIntentBits, REST, Routes } from "discord.js";
import type { GameGuide } from "@prydwen-build-bots/prydwen";
import { buildCommand } from "./build-command";
import { botToken, requiredEnv } from "./config";
import { onInteraction } from "./interaction-create";

export async function startBot(guide: GameGuide) {
  const command = buildCommand(guide);
  const client = new Client({ intents: [GatewayIntentBits.Guilds] });
  client.once(Events.ClientReady, (ready) => console.log(`Ready! Logged in as ${ready.user.tag}`));
  client.on(Events.InteractionCreate, (interaction) => {
    onInteraction(interaction, command).catch(console.error);
  });
  await client.login(botToken());
}
export async function deployCommands(guide: GameGuide, scope = "guild") {
  if (scope !== "guild" && scope !== "global") throw new Error("Choose between guild and global.");
  const applicationId = requiredEnv("CLIENT_ID");
  const route =
    scope === "global"
      ? Routes.applicationCommands(applicationId)
      : Routes.applicationGuildCommands(applicationId, requiredEnv("GUILD_ID"));
  const rest = new REST({ version: "10" }).setToken(botToken());

  await rest.put(route, { body: [buildCommand(guide).data.toJSON()] });
  console.log(`Deployed /build for ${guide.title} (${scope}).`);
}
