import { EmbedBuilder, SlashCommandBuilder, type ChatInputCommandInteraction } from "discord.js";
import { fetchBuild, type GameGuide } from "@prydwen-build-bots/prydwen";
const footerDate = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Europe/Paris",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function buildCommand(guide: GameGuide) {
  const data = new SlashCommandBuilder()
    .setName("build")
    .setDescription(`Show the Prydwen build for a ${guide.title} character.`)
    .addStringOption((option) =>
      option
        .setName("character")
        .setDescription(`Character name or Prydwen slug (e.g. ${guide.example})`)
        .setRequired(true)
        .setMaxLength(100),
    );
  async function execute(interaction: ChatInputCommandInteraction) {
    await interaction.deferReply();
    const slug = interaction.options
      .getString("character", true)
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-");
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      await interaction.editReply(
        `Use the character name from the Prydwen URL, such as ${guide.example}.`,
      );
      return;
    }
    const result = await fetchBuild(guide, slug);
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
        build.fields.map((field) => ({
          name: field.name.slice(0, 256),
          value: field.value.slice(0, 1024),
        })),
      );
    if (build.color !== undefined) embed.setColor(build.color);
    if (build.portrait) embed.setThumbnail(build.portrait);
    await interaction.editReply({ embeds: [embed] });
  }

  return { data, execute, cooldown: 3 };
}
