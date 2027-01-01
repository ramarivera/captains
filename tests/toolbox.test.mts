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
