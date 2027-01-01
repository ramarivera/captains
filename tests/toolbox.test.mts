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
