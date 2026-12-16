import type { GameGuide, HTMLElement } from "@prydwen-build-bots/prydwen";

// Prydwen's --hsr-element-* profile colors.
const elementColors: Record<string, number | undefined> = {
  physical: 0x979797,
  fire: 0xee473d,
  ice: 0x2692d3,
  lightning: 0xc65ade,
  wind: 0x61cf93,
  quantum: 0x7e74eb,
  imaginary: 0xe6d863,
};

export const guide: GameGuide = {
  title: "Honkai: Star Rail",
  path: "star-rail",
  example: "aha",
  fragment: "#build",
  parse(page) {
    const name = page
      .querySelector(".hsr-hero-name")
      ?.text.trim()
      .replace(/ Build and Guide$/, "");
    const cards = page.querySelectorAll(".hsr-relic-card");

    function bestSet(title: string) {
      const card = cards.find((candidate) => candidate.querySelector("h3")?.text.trim() === title);
      return card
        ?.querySelector("tbody tr .item-cell")
        ?.querySelectorAll(".hsr-gear-name")
        .map((item) => item.text.trim())
        .join(" + ");
    }

    function readStats(rows: HTMLElement[], selector: string) {
      return rows.flatMap((row) => {
        const label = row.querySelector(".hsr-stat-tile span")?.text.trim();
        const value = row.querySelector(selector)?.text.trim();
        const note = row.querySelector(".hsr-endgame-comment")?.text.trim();
        return label && value ? [{ label, value, note }] : [];
      });
    }

    const relics = bestSet("Best Relic Sets");
    const ornaments = bestSet("Best Planetary Sets");
    const mainStats = readStats(
      page.querySelector(".hsr-main-stat-build")?.querySelectorAll(".hsr-main-stat-row") ?? [],
      ".hsr-main-stat-panel strong",
    );
    const endgame = readStats(
      page.querySelector(".hsr-endgame-stats")?.querySelectorAll(".hsr-endgame-row") ?? [],
      ".value",
    );
    if (!name || !relics || !ornaments || !mainStats.length) return null;
    const portrait = page
      .querySelectorAll("img")
      .find(
        (img) =>
          img.getAttribute("alt") === name && img.getAttribute("src")?.endsWith("_icon.webp"),
      )
      ?.getAttribute("src");
    const element = page
      .querySelector(".hsr-character-hero .chip.element")
      ?.text.trim()
      .toLowerCase();
    const color =
      element && Object.hasOwn(elementColors, element) ? elementColors[element] : undefined;
    const fields = [
      { name: "Relics", value: relics },
      { name: "Planar Ornaments", value: ornaments },
      { name: "Main Stats", value: mainStats.map((s) => `**${s.label}** · ${s.value}`).join("\n") },
    ];
    if (endgame.length) {
      fields.push({
        name: "Endgame Stat Targets",
        value: endgame
          .map(({ label, value, note }) => {
            if (value === "—" && note) {
              return `**${label}** · ${note.length <= 80 ? note : "See the guide for details"}`;
            }
            return `**${label}** · ${value}${note && note.length <= 80 ? " · " + note : ""}`;
          })
          .join("\n"),
      });
    }
    return { name, fields, portrait, color };
  },
};
