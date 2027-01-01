import { execFileSync } from "node:child_process";
import { cpSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

// Use the same Captains overlay as install.sh. Fail on drift before publishing.
export const supported = "0.1.19-nightly.20261231.7098.patch";
const git = (cwd: string, ...args: string[]) =>
  execFileSync("git", args, { cwd, encoding: "utf8" });
export function install(web: string, test = false) {
  const root = resolve(web, "../..");
  const source = resolve(import.meta.dirname, "..");
  const overlay = join(source, "patches", supported);
  const selection = join(import.meta.dirname, "selection.patch");
  git(root, "apply", "--check", overlay);
  git(root, "apply", overlay);
  git(root, "apply", selection);
  const components = join(web, "src/components");
  cpSync(join(source, "captains"), join(components, "captains"), {
    recursive: true,
  });
  if (test)
    cpSync(
      join(source, "../tests/selection.browser.test.tsx"),
      join(components, "CaptainSelection.browser.test.tsx"),
    );
  const text = readFileSync(join(components, "Sidebar.tsx"), "utf8");
  if (
    !text.includes("<CaptainStatus />") ||
    !text.includes("<ListedThreadRow") ||
    !text.includes("<CaptainSidebar") ||
    !text.includes("captainsHistory: historyVisit(")
  )
    throw Error("Incomplete Captains sidebar installation");
}
if (import.meta.main) {
  const web = process.argv[2];
  if (!web) throw Error("Pass the T3 apps/web folder");
  install(resolve(web), process.argv[3] === "--test");
}
