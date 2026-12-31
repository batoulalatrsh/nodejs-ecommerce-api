import { globSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import ar from "../../messages/ar.json";
import en from "../../messages/en.json";
import { formatDate, formatPrice } from "./format";
import { directionOf, pickLanguage } from "./languages";

const flat = (messages) =>
  Object.entries(messages).flatMap(([group, texts]) =>
    Object.entries(texts).map(([key, text]) => [`${group}.${key}`, text]),
  );
const parts = (text) => (text.match(/\{\w+|<\w+>/g) || []).sort();

describe("the two languages", () => {
  it("have the same texts, and none is empty", () => {
    expect(flat(ar).map(([key]) => key)).toEqual(flat(en).map(([key]) => key));
    for (const [key, text] of [...flat(ar), ...flat(en)]) {
      expect(text.trim(), key).not.toBe("");
    }
  });

  it("use the same values, such as {name}", () => {
    const arabic = Object.fromEntries(flat(ar));
    for (const [key, text] of flat(en)) {
      expect(parts(arabic[key]), key).toEqual(parts(text));
    }
  });

  it("have a text for every error key in the code", () => {
    const files = globSync("src/{lib,features}/**/*.{js,jsx}")
      .filter((file) => !file.includes(".test."))
      .map((file) => readFileSync(file, "utf8"))
      .join("\n");
    const used = [
      // { error: "key" } and { 401: "key" }
      ...files.matchAll(/(?:error|\b\d{1,3}): "(\w+)"/g),
      // "API message": "key"
      ...files.matchAll(/^ {2}"[^"]+": "(\w+)",$/gm),
    ].map((match) => match[1]);
    const keys = used.filter(
      (key) => !/^(client|guest|everyone|staff|admin)$/.test(key),
    );

    expect(keys.length).toBeGreaterThan(10);
    for (const key of keys) expect(Object.keys(en.errors)).toContain(key);
  });
});

describe("pickLanguage", () => {
  it.each([
    ["ar", "en-GB,en", "ar"],
    ["en", "ar-EG,ar", "en"],
    [undefined, "ar-EG,ar;q=0.9,en;q=0.8", "ar"],
    [undefined, "en-GB,en;q=0.9,ar;q=0.8", "en"],
    [undefined, "fr-FR,fr;q=0.9,ar;q=0.8", "ar"],
    [undefined, "fr-FR", "en"],
    [undefined, null, "en"],
    ["../secret", null, "en"],
  ])("saved %s, browser %s => %s", (saved, browser, language) => {
    expect(pickLanguage(saved, browser)).toBe(language);
  });

  it("Arabic reads from the right", () => {
    expect(directionOf("ar")).toBe("rtl");
    expect(directionOf("en")).toBe("ltr");
  });
});

describe("prices and dates", () => {
  it("English", () => {
    expect(formatPrice(1250.5, "en")).toBe("EGP 1,250.50");
    expect(formatDate("2026-12-31T10:00:00Z", "en")).toBe("31 Dec 2026");
  });

  it("Arabic, with the digits 0-9", () => {
    expect(formatPrice(1250.5, "ar")).toBe("\u20661,250.50\u2069 ج.م");
    const date = formatDate("2026-12-31T10:00:00Z", "ar");
    expect(date).toContain("31");
    expect(date).toContain("ديسمبر");
    expect(date).toContain("2026");
  });
});
