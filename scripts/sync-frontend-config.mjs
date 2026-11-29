import { existsSync, readFileSync, writeFileSync } from "node:fs";

const apps = [
  "Evolve-main",
  "Evolve-Exam",
  "Evolve-Student",
  "Evolve-Teacher",
  "Evolve-Test",
];
const configFiles = [
  "tsconfig.app.json",
  "tsconfig.node.json",
  "eslint.config.js",
];
const root = new URL("../", import.meta.url);
const write = process.argv.includes("--write");

for (const app of apps) {
  for (const file of configFiles) {
    const template = readFileSync(
      new URL(`config/frontend/${file}`, root),
      "utf8",
    ).replaceAll("\r\n", "\n");
    let expected = template;
    if (file.endsWith(".json")) {
      const config = JSON.parse(template);
      if (app === "Evolve-Student" && file === "tsconfig.app.json") {
        config.include.push(
          "../Evolve-Teacher/src/pages/testMonitoring.tsx",
          "../Evolve-Teacher/src/pages/RealtimeLogs.tsx",
        );
      }
      expected = `${JSON.stringify(config, null, 2)}\n`;
    }

    const target = new URL(`${app}/${file}`, root);
    if (
      existsSync(target) &&
      readFileSync(target, "utf8").replaceAll("\r\n", "\n") === expected
    )
      continue;

    if (write) {
      writeFileSync(target, expected);
    } else {
      console.error(
        `${app}/${file} differs from the shared settings. Run pnpm tooling:sync.`,
      );
      process.exitCode = 1;
    }
  }
}
