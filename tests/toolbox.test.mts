import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { install, supported } from "../src/toolbox/install.mts";

const source = (file: string) =>
  readFileSync(new URL("../src/" + file, import.meta.url), "utf8");
test("the fork keeps its existing sidebar, status stays read-only and works remotely", () => {
  assert.match(source("patches/" + supported), /<CaptainSidebar/);
  const status = source("captains/CaptainStatus.tsx");
  assert.match(status, /VITE_CAPTAIN_STATUS_BASE/);
  assert.match(status, /https:\/\/workbench\.xalda-procyon\.ts\.net:47681/);
  assert.doesNotMatch(
    status,
    /method:|localStorage|thread_send|useCaptainActions|lookout/,
  );
  assert.match(source("toolbox/selection.patch"), /<CaptainStatus/);
});
test("unsupported versions never substitute another sidebar", () => {
  assert.throws(() => install("/missing-captains-checkout/apps/web"));
});

test("the fork installer and README agree on Toolbox support", () => {
  const script = source("../install.sh");
  const docs = source("../README.md");
  assert.equal(docs.match(/^# /gm)?.length, 1);
  assert.match(script, /repo="https:\/\/github.com\/ramarivera\/captains.git"/);
  const versions = script.match(/local supported="([^"]+)"/)?.[1]?.split(" ");
  assert.deepEqual(versions, [
    "0.1.19-nightly.20261231.7098",
    "0.1.19-nightly.20270101.7111",
    "0.1.19-nightly.20270101.7124",
  ]);
  for (const version of versions) assert.ok(docs.includes(version));
  assert.match(script, /without Toolbox status or the history fix/);
});
