import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(path, "utf8");

describe("UI component guide", () => {
  it("names every shared component, so nobody builds one that already exists", () => {
    const names = [...read("src/shared/components/ui/index.ts").matchAll(/default as (Ui\w+)/g)].map((match) => match[1]!);
    const guide = read("docs/ui-components.md");
    expect(names.length).toBeGreaterThan(60);
    expect(names.filter((name) => !guide.includes(`\`${name}\``) && !guide.includes(`<${name} `))).toEqual([]);
  });

  it("imports every shared component a screen uses, because Vue only warns when one is missing", () => {
    const screens = import.meta.glob("/src/**/*.vue", { query: "?raw", import: "default", eager: true });
    const missing = Object.entries(screens).flatMap(([path, source]) => {
      const script = String(source).split("</script>")[0]!;
      const used = new Set([...String(source).matchAll(/<(Ui[A-Z]\w*)/g)].map((match) => match[1]!));
      return [...used].filter((name) => !new RegExp(`\\b${name}\\b`).test(script)).map((name) => `${path}: ${name}`);
    });
    expect(missing).toEqual([]);
  });

  it("keeps browser confirm and alert boxes out of the admin", () => {
    const sources = import.meta.glob("/src/**/*.{ts,vue}", { query: "?raw", import: "default", eager: true });
    const offenders = Object.entries(sources).filter(([, source]) => /(window|globalThis)\.(confirm|alert)\b/.test(String(source)));
    expect(offenders.map(([path]) => path)).toEqual([]);
  });
});
