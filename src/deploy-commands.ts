import { REST, Routes } from "discord.js";
import { commands } from "./commands";
import { botToken, requiredEnv } from "./config";

const scope = process.argv[2] ?? "guild";
if (scope !== "guild" && scope !== "global") throw new Error("Choose between guild and global.");
const applicationId = requiredEnv("CLIENT_ID");
const route =
  scope === "global"
    ? Routes.applicationCommands(applicationId)
    : Routes.applicationGuildCommands(applicationId, requiredEnv("GUILD_ID"));
const rest = new REST({ version: "10" }).setToken(botToken());
await rest.put(route, { body: commands.map((command) => command.data.toJSON()) });
console.log(`Commands deployed (${scope}): ${[...commands.keys()].join(", ")}`);
