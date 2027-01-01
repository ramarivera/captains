# Toolbox in Captains

The fork builds SoulSniper's Captains sidebar, including its sections, pins, crews, Chats,
machine labels and row actions. The status panel reads aggregate counts and scores over
HTTPS from the Workbench tailnet address on port 47681. Set VITE_CAPTAIN_STATUS_BASE
at build time for another writer. Grok Bot and Toolbox own the captain rules.

In a clean [supported T3 checkout](../../README.md#versions) use Node 24 and run
`node src/toolbox/install.mts <absolute-path-to-apps/web> --test` from the fork.
Install the web workspace from T3 with pnpm, then run `pnpm exec effect-tsgo tsrs --noEmit` and
`pnpm exec vp test run src/components/CaptainSelection.browser.test.tsx` from apps/web.

A transfer moves the live conversation. The old machine keeps readable history.
Captains splits held rows out before T3 filters Chats, so a transfer can appear
in both sections. Explicit sidebar visits to history now carry the exact machine,
thread and transfer ID in the navigation entry. Links and later moves still follow
T3's normal handoff. The source remains read-only. Distinct threads with identical
titles and local IDs continue to open independently.
