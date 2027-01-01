import { test } from "node:test";
import assert from "node:assert/strict";
import { displayed } from "../src/toolbox/threads.mts";
import { sidebar } from "../src/toolbox/install.mts";
import { readFileSync } from "node:fs";

const title = "Archive";
const target = {
  environmentId: "mini",
  id: "thread:import:42",
  title,
  pinned: true,
  group: "Photos",
};
const from = {
  environmentId: "laptop",
  id: "old",
  title,
  handoff: { state: "departed", environmentId: "mini", threadId: target.id },
};
test("a pinned import and its departed Chats entry have one destination in either order", () => {
  assert.deepEqual(displayed([from, target]), [target]);
  assert.deepEqual(displayed([target, from]), [target]);
  assert.deepEqual(displayed([from]), [from]);
  assert.deepEqual(
    displayed([from, { ...target, archivedAt: "yesterday" }]).length,
    2,
  );
});
test("equal names and local ids on distinct machines keep their own selection", () => {
  const laptop = { ...target, environmentId: "laptop" };
  const result = displayed([target, laptop, { ...target }]);
  assert.deepEqual(result, [target, laptop]);
  for (const row of result)
    assert.deepEqual(
      result.filter(
        (r) => r.id === row.id && r.environmentId === row.environmentId,
      ),
      [row],
    );
  assert.equal(
    displayed([from, { ...target, environmentId: "elsewhere" }]).length,
    2,
  );
});
test("fail closed on T3 changes, never load the legacy captain engine", () => {
  assert.throws(() => sidebar("unknown source"), /Unrecognized/);
  const source = readFileSync(
    new URL("../src/toolbox/CaptainStatus.tsx", import.meta.url),
    "utf8",
  );
  assert.match(source, /127\.0\.0\.1:47681\/v1\/status/);
  assert.doesNotMatch(
    source,
    /method:|localStorage|thread_send|useCaptainActions|lookout/,
  );
});
test("two transfers hide both departures in either order", () => {
  const oldest = {
    ...from, id: "original", environmentId: "third",
    handoff: { state: "departed", environmentId: from.environmentId, threadId: from.id },
  };
  assert.deepEqual(displayed([from, oldest, target]), [target]);
  assert.deepEqual(displayed([oldest, from, target]), [target]);
});
test("the supported sidebar keeps scoped selection, labels and consumers", () => {
  const header = "<SidebarChromeHeader isElectron={isElectron} />";
  const supported = [
    "  const threads =\n    excludedEnvironmentIds.size === 0 ? all : filtered;",
    "  const promotingDraftThreadKeys = usePromotingDraftThreadKeys();",
    "  render(threads, promotingDraftThreadKeys);",
    header,
    "isActive={routeRowThreadKey === threadKey}",
    "environmentLabel={environmentLabelById.get(thread.environmentId)}",
  ].join("\n");
  const result = sidebar(supported);
  assert.ok(result.includes("const threads = displayed(visibleEnvironments);"));
  assert.ok(result.includes("render(threads, promotingDraftThreadKeys);"));
  assert.ok(result.includes(header + "\n      <CaptainStatus />"));
  assert.ok(result.includes("isActive={routeRowThreadKey === threadKey}"));
  assert.throws(() => sidebar(supported + header), /Unrecognized/);
  assert.throws(() => sidebar(supported.replace(header, "")), /Unrecognized/);
  assert.throws(() => sidebar(supported.replace("threadKey}", "id}")), /scoped/);
});
