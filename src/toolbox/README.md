# Read-only desktop view

Toolbox builds this entry point against the exact T3 desktop tag. From the fork root run
`node src/toolbox/install.mts <path-to-t3-apps/web>` in a clean T3 source checkout before its web build.
Only this directory's two UI modules enter the build. The Toolbox publisher never runs the upstream installer.
The web app reads the local daemon's aggregate status at `http://127.0.0.1:47681/v1/status`.
It doesn't own captain sessions, credentials, worker commands or decisions. Grok Bot handles conversation.

T3 keys selection by environment and thread. A transfer leaves a departure record behind.
Before T3 builds the sidebar groups, drop the departure only when its matching destination is present.
An unavailable destination leaves the source visible.

Use Node 24 or newer. Run `node --test tests/toolbox.test.mts` in the fork.
