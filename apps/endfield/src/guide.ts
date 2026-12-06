import type { GameGuide } from "@prydwen-build-bots/prydwen";

export const guide: GameGuide = {
  title: "Arknights: Endfield",
  path: "arknights-endfield",
  example: "laevatain",
  parse(page) {
    const portrait = page.querySelector(".character-top img");
    const name = portrait?.getAttribute("alt");
    const root = page.querySelector(".character-ake");
    const weapon = root?.querySelector(".build-setup .endfield-weapon-accordion");
    const weaponName = weapon?.querySelector(".name")?.text.trim();
    const gear = root?.querySelector(".build-setup .gear-pieces");
    if (!name || !weaponName || !gear || !root) return null;
    const rank = weapon?.querySelector(".cone-super")?.text.trim();
    const set = gear
      .closest(".comments")
      ?.previousElementSibling?.querySelector(".sets")
      ?.text.trim();
    const pieces = gear.querySelectorAll(".column").flatMap((piece) => {
      const slot = piece.querySelector(".gear-type")?.text.trim();
      const item = piece.querySelector(".weapon-name")?.text.trim();
      return slot && item ? [`**${slot}** · ${item}`] : [];
    });
    if (!pieces.length) return null;
    const fields = [
      { name: "Weapon", value: [weaponName, rank].filter(Boolean).join(" ") },
      { name: set ? `Gear · ${set}` : "Gear", value: pieces.join("\n") },
    ];
    for (const order of root.querySelectorAll("blockquote.skill-order")) {
      const heading = order.previousElementSibling;
      const role = heading?.rawTagName === "h6" ? heading.text.trim().replace(/:$/, "") : "";
      fields.push({
        name: role ? `Skill Priority · ${role}` : "Skill Priority",
        value: order.text.trim(),
      });
    }
    return { name, portrait: portrait?.getAttribute("src"), fields };
  },
};
