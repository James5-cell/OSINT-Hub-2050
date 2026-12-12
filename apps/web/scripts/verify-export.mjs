import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const workflows = JSON.parse(await readFile(new URL("../data/workflows.en.json", import.meta.url), "utf8"));
const paths = ["", "about/", "directory/", "learn/", "search/", "tasks/", "workflows/",
  ...workflows.map(({ id }) => `workflows/${id}/`)];
const read = (file) => readFile(new URL(`../out/${file}`, import.meta.url), "utf8");
const home = await read("index.html");
const canonicalHome = home.match(/<link rel="canonical" href="([^"]+)"/);
assert.ok(canonicalHome, "Home canonical URL exists");
const site = new URL(process.env.NEXT_PUBLIC_SITE_URL || canonicalHome[1]).origin;
const sitemap = await read("sitemap.xml");

for (const path of paths) {
  const en = `${site}/${path}`;
  const zh = `${site}/zh-tw/${path}`;
  for (const [prefix, lang, canonical] of [["", "en", en], ["zh-tw/", "zh-TW", zh]]) {
    const file = `${prefix}${path}index.html`;
    const html = await read(file);
    assert.ok(html.includes(`<html lang="${lang}"`), `${file}: document language`);
    assert.ok(html.includes(`<link rel="canonical" href="${canonical}"`), `${file}: canonical URL`);
    for (const [language, sibling] of [["en", en], ["zh-TW", zh]]) {
      assert.ok(html.includes(`hrefLang="${language}" href="${sibling}"`), `${file}: ${language} alternate`);
    }
    assert.ok(sitemap.includes(`<loc>${canonical}</loc>`), `${file}: listed in sitemap`);
  }
}
assert.match(await read("404.html"), /Page not found/);
assert.match(await read("robots.txt"), /\/sitemap\.xml/);
console.log(`Verified ${paths.length * 2} bilingual static routes, sitemap, robots and 404.`);
