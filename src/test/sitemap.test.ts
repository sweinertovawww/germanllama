import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GAMES } from "@/redesign/data";
import { SITE_LANGS } from "@/redesign/ui";

const xml = readFileSync("public/sitemap.xml", "utf8");
const urls = [...xml.matchAll(/<loc>https:\/\/www\.germanllama\.com([^<]*)<\/loc>/g)].map((m) => m[1]);

describe("sitemap", () => {
  it("contains every page that old addresses redirect to", () => {
    const { redirects } = JSON.parse(readFileSync("vercel.json", "utf8")) as { redirects: { destination: string }[] };
    const targets = redirects.map((r) => r.destination).filter((d) => !d.includes(":"));
    expect(targets.filter((d) => !urls.includes(d))).toEqual([]);
  });

  it("lists every game", () => {
    expect(GAMES.map((g) => g.path).filter((p) => !urls.includes(p))).toEqual([]);
  });

  it("lists every page in every site language, once", () => {
    const pages = urls.filter((u) => !u.includes("?"));
    const expected = pages.flatMap((p) => SITE_LANGS.map(({ code }) => (code === "cs" ? p : `${p}?lang=${code}`)));
    expect([...urls].sort()).toEqual(expected.sort());
  });
});
