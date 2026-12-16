import { expect, spyOn, test } from "bun:test";
import { parse } from "node-html-parser";
import { guide } from "../../../apps/silver-palace/src/guide";
import { fetchBuild } from "../src";

test("Cinderella and the ashley slug both resolve to the same guide", async () => {
  const url = "https://www.prydwen.gg/silver-palace/characters/ashley/";
  const request = spyOn(globalThis, "fetch");
  try {
    for (const slug of ["cinderella", "ashley"]) {
      request.mockResolvedValueOnce(new Response("<html></html>"));
      expect((await fetchBuild(guide, slug))?.url).toBe(url + "#build");
      expect(request).toHaveBeenLastCalledWith(url, expect.anything());
    }
  } finally {
    request.mockRestore();
  }
});

function profile(name: string, content: string) {
  return parse(`
    <div class="silver-palace-character-page">
      <div class="silver-palace-character-hero">
        <h1 class="silver-palace-hero-name">${name} Build and Guide</h1>
        <span class="character-element">Glacies</span>
      </div>
      ${content}
    </div>`);
}

test("Silver Palace joins the summary with the corresponding Motive refinement", () => {
  const portrait = "https://cdn.prydwen.gg/images/silver-palace/characters/gratia_card.webp";
  const page = profile(
    "Gratia",
    `
    <meta property="og:image" content="${portrait}">
    <div class="sp-build-glance">
      <div class="sp-glance-tile t-motive">
        <span class="sp-glance-label">Best Motive</span>
        <span class="sp-glance-item-name">The Chivalry Mystery</span>
      </div>
      <div class="sp-glance-tile t-skill">
        <span class="sp-glance-label">Skill Priority</span>
        <span class="sp-chain-step"><strong><img><span>Skill</span></strong></span>
        <span class="sp-chain-step"><i>&gt;</i><strong>Tactical Assault</strong></span>
        <span class="sp-chain-step"><i>=</i><strong>Basic Attack</strong></span>
      </div>
      <div class="sp-glance-tile t-team">
        <span class="sp-glance-label">Best Team</span>
        <div class="sp-glance-member"><strong>Cinderella</strong><em>DPS</em></div>
        <div class="sp-glance-member"><strong>Gratia</strong><em>Support</em></div>
      </div>
    </div>
    <div id="build" hidden><div class="hsr-rank-card">
      <span class="mini-label">Motives</span>
      <table><tbody><tr><td><a class="hsr-gear-name">The Chivalry Mystery</a>
        <span class="hsr-gear-badge">R5</span></td></tr></tbody></table>
    </div></div>`,
  );
  expect(guide.parse(page)).toEqual({
    name: "Gratia",
    color: 0x61caed,
    portrait,
    fields: [
      { name: "Best Motive", value: "The Chivalry Mystery (R5)" },
      { name: "Skill Priority", value: "Skill > Tactical Assault = Basic Attack" },
      { name: "Best Team", value: "Cinderella · Gratia" },
    ],
  });
  page.querySelector(".hsr-gear-name")!.set_content("A different Motive");
  expect(guide.parse(page)?.fields[0]?.value).toBe("The Chivalry Mystery");
});

test("Silver Palace keeps both catalysts and skips an unpublished team", () => {
  const page = profile(
    "Skink",
    `
    <div class="sp-build-glance">
      <div class="sp-glance-tile t-catalyst">
        <span class="sp-glance-label">Best Catalysts</span>
        <span class="sp-glance-item-name">Wolframite &amp; Green Vitriol</span>
      </div>
      <div class="sp-glance-tile t-team">
        <span class="sp-glance-label">Best Team</span><span class="sp-glance-empty">Coming soon</span>
      </div>
    </div>`,
  );
  expect(guide.parse(page)?.fields).toEqual([
    { name: "Best Catalysts", value: "Wolframite & Green Vitriol" },
  ]);
});

test("only an explicit build placeholder means the build is unpublished", () => {
  const placeholder =
    '<div class="silver-palace-tab-placeholder">This section is not available yet.</div>';
  expect(guide.parse(profile("Red Rose", `<div id="build">${placeholder}</div>`))?.fields).toEqual([
    { name: "Build status", value: "Prydwen hasn’t published a build for Red Rose yet." },
  ]);
  expect(guide.parse(profile("Red Rose", `<div id="teams">${placeholder}</div>`))).toBeNull();
  expect(guide.parse(parse("<html>Unexpected layout</html>"))).toBeNull();
});
