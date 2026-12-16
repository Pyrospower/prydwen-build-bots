import { parse, type HTMLElement } from "node-html-parser";
export type { HTMLElement };

export interface Build {
  name: string;
  portrait?: string;
  color?: number;
  fields: { name: string; value: string }[];
}
export interface GameGuide {
  path: "star-rail" | "zenless" | "arknights-endfield" | "silver-palace";
  title: string;
  example: string;
  fragment?: string;
  aliases?: ReadonlyMap<string, string>;
  parse(page: HTMLElement): Build | null;
}

export async function fetchBuild(guide: GameGuide, slug: string) {
  const character = guide.aliases?.get(slug) ?? slug;
  const url = `https://www.prydwen.gg/${guide.path}/characters/${encodeURIComponent(character)}/`;
  const response = await fetch(url, {
    headers: { Accept: "text/html", "User-Agent": "PrydwenBuildBots/1.0" },
    signal: AbortSignal.timeout(10000),
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Prydwen HTTP ${response.status}`);
  return { url: url + (guide.fragment ?? ""), build: guide.parse(parse(await response.text())) };
}
