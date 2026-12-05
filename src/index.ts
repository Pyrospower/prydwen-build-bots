import { Client, Events, GatewayIntentBits } from "discord.js";
import { botToken } from "./config";
import { onReady } from "./events/ready";
import { onInteraction } from "./events/interaction-create";

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
client.once(Events.ClientReady, onReady);
client.on(Events.InteractionCreate, (interaction) => {
  onInteraction(interaction).catch(console.error);
});
await client.login(botToken());
