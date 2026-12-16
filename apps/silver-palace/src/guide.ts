import type { GameGuide } from "@prydwen-build-bots/prydwen";

// Prydwen's --silver-palace-element-* profile colors.
const colors = new Map<string, number>([
  ["ignis", 0xfd5a48],
  ["glacies", 0x61caed],
  ["fulmen", 0xc4860f],
  ["gravitas", 0x9967e9],
  ["radiatio", 0x06a32e],
  ["alba", 0x9ea1e6],
  ["ferrugo", 0xb91944],
]);

export const guide: GameGuide = {
  title: "Silver Palace",
  path: "silver-palace",
  example: "gratia",
  fragment: "#build",
  aliases: new Map([["cinderella", "ashley"]]),
  parse(page) {
    const profile = page.querySelector(".silver-palace-character-page");
    const name = profile
      ?.querySelector(".silver-palace-hero-name")
      ?.text.trim()
      .replace(/ Build and Guide$/, "");
    if (!profile || !name) return null;

    const summary = profile.querySelector(".sp-build-glance");
    const motive = profile
      .querySelectorAll("#build .hsr-rank-card")
      .find((card) => card.querySelector(".mini-label")?.text.trim() === "Motives")
      ?.querySelector("tbody tr");
    const fields = [];
    for (const tile of summary?.querySelectorAll(".sp-glance-tile") ?? []) {
      const label = tile.querySelector(".sp-glance-label")?.text.trim();
      if (!label) continue;

      const item = tile.querySelector(".sp-glance-item-name")?.text.trim();
      const priority = tile
        .querySelectorAll(".sp-chain-step i, .sp-chain-step strong")
        .map((part) => part.text.trim())
        .join(" ");
      const team = tile
        .querySelectorAll(".sp-glance-member strong")
        .map((member) => member.text.trim())
        .join(" · ");
      let value = item || priority || team;
      // The summary omits the refinement, which can change the ranking.
      if (
        tile.classList.contains("t-motive") &&
        item &&
        motive?.querySelector(".hsr-gear-name")?.text.trim() === item
      ) {
        const rank = motive.querySelector(".hsr-gear-badge")?.text.trim();
        if (rank) value += ` (${rank})`;
      }
      if (value) fields.push({ name: label, value });
    }

    if (!fields.length) {
      const placeholder = profile.querySelector("#build .silver-palace-tab-placeholder");
      if (!placeholder?.text.includes("not available yet")) return null;
      fields.push({
        name: "Build status",
        value: `Prydwen hasn’t published a build for ${name} yet.`,
      });
    }

    const element = profile
      .querySelector(".silver-palace-character-hero .character-element")
      ?.text.trim()
      .toLowerCase();
    const image = page.querySelector('meta[property="og:image"]')?.getAttribute("content");
    const splash = profile.querySelector(".silver-palace-character-hero img")?.getAttribute("src");
    const portrait = [image, splash].find((src) =>
      src?.startsWith("https://cdn.prydwen.gg/images/silver-palace/characters/"),
    );
    return { name, fields, portrait, color: colors.get(element ?? "") };
  },
};
