import { expect, test } from "bun:test";
import { parse } from "node-html-parser";
import { guide as starRail } from "../../../apps/star-rail/src/guide";
import { guide as zenless } from "../../../apps/zenless/src/guide";
import { guide as endfield } from "../../../apps/endfield/src/guide";

test("a profile can exist before its build is published", () => {
  const page = parse('<div class="character-top"><img alt="Upcoming"></div>');
  for (const guide of [starRail, zenless, endfield]) expect(guide.parse(page)).toBeNull();
});

test("Star Rail refers to the guide when a target only has a long explanation", () => {
  const page = parse(`
    <h1 class="hsr-hero-name">Sparkle Build and Guide</h1>
    ${["Best Relic Sets", "Best Planetary Sets"]
      .map(
        (title) => `
      <div class="hsr-relic-card"><h3>${title}</h3>
        <table><tbody><tr><td class="item-cell"><span class="hsr-gear-name">Set</span></td></tr></tbody></table>
      </div>`,
      )
      .join("")}
    <div class="hsr-main-stat-build"><div class="hsr-main-stat-row">
      <div class="hsr-stat-tile"><span>Feet</span></div><div class="hsr-main-stat-panel"><strong>Speed</strong></div>
    </div></div>
    <div class="hsr-endgame-stats"><div class="hsr-endgame-row">
      <div class="hsr-stat-tile"><span>Speed</span></div><span class="value">—</span>
      <div class="hsr-endgame-comment">${"Different thresholds apply. ".repeat(4)}</div>
    </div></div>`);
  expect(starRail.parse(page)?.fields.at(-1)?.value).toBe("**Speed** · See the guide for details");
});

test("Zenless keeps alternative endgame targets without nested explanations", () => {
  const page = parse(`
    <div class="character-top"><img alt="Astra Yao"></div>
    <div class="zzz-engine"><span class="zzz-set-name">Elegant Vanity</span></div>
    <div class="zzz-weapon-accordion"><span class="zzz-weapon-name">Astral Voice</span></div>
    <div class="endgame-stats">
      <ul><li><p>ATK: 3430+</p><ul><li><p>Explanation</p></li></ul></li></ul>
      <p>Choose one</p><ul><li><p>CRIT</p></li></ul>
      <p>OR</p><ul><li><p>Anomaly Proficiency</p></li></ul>
    </div>`);
  expect(zenless.parse(page)?.fields.at(-1)?.value).toBe(
    "ATK: 3430+\nChoose one\nCRIT\nOR\nAnomaly Proficiency",
  );
});

test("Zenless pairs the featured set with its own recommended two-piece set", () => {
  const page = parse(`
    <div class="character-top"><img alt="Miyabi"></div>
    <div class="zzz-engine"><span class="zzz-set-name">Hailstorm Shrine</span></div>
    <div class="single-item"><div class="zzz-weapon-accordion"><span class="zzz-weapon-name">Branch &amp; Blade Song (4-PC)</span></div></div>
    <div><ul class="small-sets">
      <li><div class="zzz-set-min"><p>Alternative</p></div></li>
      <li><div class="zzz-set-min"><p>Polar Metal</p></div> (Recommended)</li>
    </ul></div>`);
  expect(zenless.parse(page)?.fields[1]?.value).toBe(
    "Branch & Blade Song (4-PC) + Polar Metal (2-PC)",
  );
});

test("Endfield keeps both kit slots even when the recommended item is identical", () => {
  const kit =
    '<div class="column"><p class="gear-type">Kit</p><strong class="weapon-name">Pyrometer</strong></div>';
  const page = parse(`
    <div class="character-ake"><div class="character-top"><img alt="Laevatain"></div>
    <div class="build-setup"><div class="endfield-weapon-accordion"><span class="name">Forgeborn Scathe</span><span class="cone-super">(P0)</span></div></div>
    <div class="build-setup"><div><div class="sets">Hot Work</div></div>
    <div class="comments"><div class="gear-pieces">${kit}${kit}</div></div></div></div>`);
  expect(endfield.parse(page)?.fields).toEqual([
    { name: "Weapon", value: "Forgeborn Scathe (P0)" },
    { name: "Gear · Hot Work", value: "**Kit** · Pyrometer\n**Kit** · Pyrometer" },
  ]);
});
