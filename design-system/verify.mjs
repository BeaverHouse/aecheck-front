import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const manifest = JSON.parse(
  await readFile(resolve(root, "design-system/manifest.json"), "utf8"),
);
const failures = [];

for (const [file, expected] of Object.entries(manifest.files)) {
  const content = await readFile(resolve(root, file), "utf8");
  const actual = createHash("sha256")
    .update(content.replace(/\r\n/g, "\n"))
    .digest("hex");
  if (actual !== expected)
    failures.push(
      `${file}: managed design file changed; update the design system source instead.`,
    );
}

async function inspect(directory) {
  for (const entry of await readdir(resolve(root, directory), {
    withFileTypes: true,
  })) {
    const file = `${directory}/${entry.name}`;
    if (entry.isDirectory()) {
      await inspect(file);
      continue;
    }
    if (manifest.files[file]) continue;
    if (manifest.folders.some((folder) => file.startsWith(`${folder}/`))) {
      failures.push(
        `${file}: the design system folders hold generated files only; keep application code outside them.`,
      );
      continue;
    }
    if (!/\.(css|tsx?)$/.test(file)) continue;
    const lines = (await readFile(resolve(root, file), "utf8"))
      .split(/\r?\n/)
      .map((line) => line.replace(/^\s*(\/\/|\/\*|\*).*$/, ""));
    for (const [index, line] of lines.entries()) {
      if (
        /(?:#[\da-fA-F]{3,8}\b|\b(?:rgb|rgba|hsl|hsla|oklch)\(|(?:bg|text|border|fill)-(?:gray|slate|zinc|neutral|stone|green|emerald|red|amber|blue|orange|yellow|pink|rose|lime|teal|cyan|sky|indigo|violet|purple)-\d|--(?:background|foreground|card|popover|primary|selected|muted|field-background|accent)(?:-foreground)?:)/.test(
          line,
        )
      ) {
        failures.push(
          `${file}:${index + 1}: use a named design token instead of a literal palette color.`,
        );
      }
      if (
        /\b(?:box-shadow|shadow-(?:2xs|xs|sm|md|lg|xl|2xl)\b)/i.test(line) &&
        !/var\(--[\w-]+\)|(?:box-shadow:\s*none)/.test(line)
      ) {
        failures.push(`${file}:${index + 1}: use a shared shadow token.`);
      }
    }
  }
}
for (const directory of ["src", "public/design"]) await inspect(directory);
if (failures.length) throw new Error(failures.join("\n"));
console.log(`${manifest.system} ${manifest.version}: design integrity passed.`);
