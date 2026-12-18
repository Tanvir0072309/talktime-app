const { execSync } = require("node:child_process");
const lint = [
  "npm --prefix backend run lint",
  "npm --prefix frontend run lint",
];
const verify = [
  "npm --prefix frontend run check:no-direct-api",
  "npm --prefix backend run typecheck",
  "npm --prefix frontend run typecheck",
  "bun run --cwd backend test --runInBand",
  "bun run --cwd backend build",
  "cd frontend && npx --no-install expo config --type public",
];
for (const command of process.argv.includes("--lint")
  ? lint
  : [...lint, ...verify]) {
  console.log(command);
  try {
    execSync(command, { stdio: "inherit" });
  } catch {
    process.exitCode = 1;
  }
}
