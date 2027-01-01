import { cpSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Apply to the stock T3 desktop web app. Never import the upstream lookout or CaptainSidebar.
export function sidebar(text: string) {
  function replace(needle: string, update: string) {
    if (text.split(needle).length !== 2)
      throw Error("Unrecognized T3 sidebar: " + needle);
    text = text.replace(needle, update);
  }
  replace(
    "const threads =\n    excludedEnvironmentIds.size === 0",
    "const visibleEnvironments =\n    excludedEnvironmentIds.size === 0",
  );
  replace(
    "  const promotingDraftThreadKeys = usePromotingDraftThreadKeys();",
    "  const threads = displayed(visibleEnvironments);\n  const promotingDraftThreadKeys = usePromotingDraftThreadKeys();",
  );
  replace(
    "<SidebarChromeHeader isElectron={isElectron} />",
    "<SidebarChromeHeader isElectron={isElectron} />\n      <CaptainStatus />",
  );
  if (
    !text.includes("isActive={routeRowThreadKey === threadKey}") ||
    !text.includes(
      "environmentLabel={environmentLabelById.get(thread.environmentId)",
    )
  )
    throw Error("T3 sidebar lost scoped selection or machine labels");
  return (
    'import { displayed } from "./captains/threads.mts";\nimport { CaptainStatus } from "./captains/CaptainStatus";\n' +
    text
  );
}
export function install(web: string, source = import.meta.dirname) {
  const dir = join(web, "src/components");
  const target = join(dir, "Sidebar.tsx");
  const updated = sidebar(readFileSync(target, "utf8"));
  for (const part of ["threads.mts", "CaptainStatus.tsx"])
    cpSync(join(source, part), join(dir, "captains", part));
  writeFileSync(target, updated);
}

if (import.meta.main) {
  const web = process.argv[2];
  if (!web) throw Error("Pass the T3 apps/web folder");
  install(web);
}
