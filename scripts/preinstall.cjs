const fs = require("node:fs");
const path = require("node:path");

// Clean up lockfiles if created by accident
for (const lockfile of ["package-lock.json", "yarn.lock"]) {
  const p = path.resolve(__dirname, "..", lockfile);
  if (fs.existsSync(p)) {
    try {
      fs.unlinkSync(p);
    } catch {
      // ignore
    }
  }
}

const agent = process.env.npm_config_user_agent || "";
if (!agent.startsWith("pnpm/")) {
  console.error("Use pnpm instead");
  process.exit(1);
}
