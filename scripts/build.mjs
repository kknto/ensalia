import { execSync } from "node:child_process";

const isCloudflareTarget =
  process.argv.includes("--cloudflare") ||
  Boolean(process.env.WORKERS_CI) ||
  Boolean(process.env.CF_PAGES);

const buildEnv = isCloudflareTarget
  ? { ...process.env, DATABASE_URL: "file:./prisma/ensalia-dev.db" }
  : process.env;

function run(command) {
  execSync(command, { stdio: "inherit", env: buildEnv });
}

run("npx prisma generate");
run("npx next build");

if (isCloudflareTarget) {
  run("npx opennextjs-cloudflare build --skipNextBuild");
}
