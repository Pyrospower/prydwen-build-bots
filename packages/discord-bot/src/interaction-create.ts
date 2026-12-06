import { MessageFlags, type Interaction } from "discord.js";
import type { buildCommand } from "./build-command";

const cooldowns = new Map<string, number>();

export async function onInteraction(
  interaction: Interaction,
  command: ReturnType<typeof buildCommand>,
) {
  if (!interaction.isChatInputCommand()) return;
  try {
    if (interaction.commandName !== command.data.name) {
      await interaction.reply({
        content: "Command unavailable.",
        flags: MessageFlags.Ephemeral,
      });
      return;
    }
    const key = `${interaction.commandName}:${interaction.user.id}`;
    const expires = cooldowns.get(key) ?? 0;
    const now = Date.now();
    if (expires > now) {
      await interaction.reply({
        content: `Try again in ${Math.ceil((expires - now) / 1000)} s.`,
        flags: MessageFlags.Ephemeral,
      });
      return;
    }
    const until = now + command.cooldown * 1000;
    cooldowns.set(key, until);
    setTimeout(() => {
      if (cooldowns.get(key) === until) cooldowns.delete(key);
    }, command.cooldown * 1000);
    await command.execute(interaction);
  } catch (error) {
    console.error(`Failed to run /${interaction.commandName}`, error);
    const content = "Couldn’t process this command. Please try again later.";
    if (interaction.deferred) {
      await interaction.editReply(content);
    } else if (!interaction.replied) {
      await interaction.reply({ content, flags: MessageFlags.Ephemeral });
    }
  }
}
