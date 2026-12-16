import type { GameGuide } from "@prydwen-build-bots/prydwen";

export const guide: GameGuide = {
  title: "Zenless Zone Zero",
  path: "zenless",
  example: "miyabi",
  parse(page) {
    const portrait = page.querySelector(".character-top img");
    const name = portrait?.getAttribute("alt");
    const engine = page.querySelector(".zzz-engine .zzz-set-name")?.text.trim();
    const disk = page.querySelector(".zzz-weapon-accordion .zzz-weapon-name");
    if (!name || !engine || !disk) return null;
    const pairs =
      disk.closest(".single-item")?.nextElementSibling?.querySelectorAll(".small-sets li") ?? [];
    const pair = pairs.find((item) => item.text.includes("(Recommended)")) ?? pairs[0];
    const secondary = pair
      ?.querySelectorAll(".zzz-set-min p")
      .map((item) => item.text.trim())
      .join(" / ");
    const fields = [
      { name: "W-Engine", value: engine },
      {
        name: "Drive Discs",
        value: [disk.text.trim(), secondary && secondary + " (2-PC)"].filter(Boolean).join(" + "),
      },
    ];
    for (const group of page.querySelectorAll(".build-tips .main-stats")) {
      const title = group.previousElementSibling;
      const lines = group.querySelectorAll(".box").flatMap((row) => {
        const slot = row.querySelector(".stats-inside")?.text.trim();
        const stat = row.querySelector(".list-stats")?.text.trim();
        return slot && stat ? [`**${slot}** · ${stat}`] : [];
      });
      const substats = group.nextElementSibling?.querySelector(".sub-stats")?.text.trim();
      if (substats) lines.push(substats);
      if (lines.length) {
        fields.push({
          name: title?.rawTagName === "h5" ? title.text.trim() : "Main Stats",
          value: lines.join("\n"),
        });
      }
    }
    // Keep alternatives and their separators, skipping nested explanatory lists.
    const firstList = page.querySelector(".endgame-stats ul");
    if (firstList?.parentNode) {
      const blocks = firstList.parentNode.children;
      const lastList = blocks.findLastIndex((block) => block.rawTagName === "ul");
      const targets = blocks
        .slice(blocks.indexOf(firstList), lastList + 1)
        .flatMap((block) => {
          if (block.rawTagName === "p") return [block.text.trim()];
          return block.querySelectorAll(":scope > li > p").map((p) => p.text.trim());
        })
        .filter(Boolean);
      if (targets.length) fields.push({ name: "Endgame Stat Targets", value: targets.join("\n") });
    }
    return { name, portrait: portrait?.getAttribute("src"), fields };
  },
};
