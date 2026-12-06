import { expect, test } from "bun:test";
import { parse } from "node-html-parser";
import { guide as starRail } from "../../../apps/star-rail/src/guide";
import { guide as zenless } from "../../../apps/zenless/src/guide";
import { guide as endfield } from "../../../apps/endfield/src/guide";

test("a profile can exist before its build is published", () => {
  const page = parse('<div class="character-top"><img alt="Upcoming"></div>');
  for (const guide of [starRail, zenless, endfield]) expect(guide.parse(page)).toBeNull();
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
