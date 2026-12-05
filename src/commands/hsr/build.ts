import { EmbedBuilder, SlashCommandBuilder, type ChatInputCommandInteraction } from "discord.js";
import { fetchBuild } from "../../prydwen/build";

export const data = new SlashCommandBuilder()
  .setName("build")
  .setDescription("Show the Prydwen build for a Honkai: Star Rail character.")
  .addStringOption((option) =>
    option
      .setName("character")
      .setDescription("Character name or Prydwen slug (e.g. Aha or Evanescia)")
      .setRequired(true)
      .setMaxLength(100),
  );

export const cooldown = 3;

const footerDate = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Europe/Paris",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export async function execute(interaction: ChatInputCommandInteraction) {
  await interaction.deferReply();
  const slug = interaction.options
    .getString("character", true)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    await interaction.editReply("Use the character name from the Prydwen URL, such as `aha`.");
    return;
  }
  const result = await fetchBuild(slug);
  if (!result) {
    await interaction.editReply(
      "Character not found on Prydwen. Check the name in the character’s guide URL.",
    );
    return;
  }
  const { build, url } = result;
  if (!build) {
    await interaction.editReply(
      `Couldn’t read the build recommendations from this guide. <${url}>`,
    );
    return;
  }
  const embed = new EmbedBuilder()
    .setTitle(`${build.name} · Build`)
    .setURL(url)
    .setFooter({ text: `Source: Prydwen · ${footerDate.format(new Date())}` })
    .addFields(
      { name: "Relics", value: build.relics },
      { name: "Planar Ornaments", value: build.ornaments },
      {
        name: "Main Stats",
        value: build.mainStats.map((s) => `**${s.label}** · ${s.value}`).join("\n"),
      },
    );
  if (build.endgame.length) {
    const lines = build.endgame.map(({ label, value, note }) => {
      const detail = note && note.length <= 80 ? ` · ${note}` : "";
      return `**${label}** · ${value}${detail}`;
    });
    embed.addFields({ name: "Endgame Stat Targets", value: lines.join("\n").slice(0, 1024) });
  }
  if (build.color !== undefined) embed.setColor(build.color);
  if (build.portrait) embed.setThumbnail(build.portrait);
  await interaction.editReply({ embeds: [embed] });
}
