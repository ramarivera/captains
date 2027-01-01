# Toolbox Captains

The [Toolbox desktop build](src/toolbox/README.md) shows daemon status and follows T3 handoffs.
Use the Toolbox publisher for this fork. The upstream installer below builds the original standalone edition.

# Captains

Permanent agents that live at the top of your T3 Code sidebar. Each one has a job, a face, and its own crew of threads.

![T3 Code with six pixel captains at the top of the sidebar and a dithered planet behind the composer](media/window.webp)

> **Unofficial.** Captains is a custom frontend for [T3 Code](https://github.com/pingdotgg/t3code), made by [@be_arsh](https://x.com/be_arsh). It isn't affiliated with or endorsed by T3 Tools, Inc.

You don't fork the app. T3 Code has a menu item, **View → Use Custom Frontend…**, that loads your build of the interface into the app you already have. The app and its server keep updating like normal, and one click puts the original interface back.

## What you get

- **Captains that hatch.** Say what you want taken care of in one sentence. An egg cracks, and out comes a captain with its own name, its own drawn face and its own schedule. The threads it starts stay under it.
- **They live on every machine.** One captain on your laptop, your server and a [cloud machine](#one-captain-every-machine). If the one it's on goes down, it opens on the next one with the same conversation.
- **Triggers they write themselves.** Say "when Priya emails me" or "if a deploy fails". The captain writes a small program that watches for it, and sleeps until [it fires](#triggers).
- **Buttons in the chat.** A captain that needs Gmail shows a Connect button right there. An email it wrote shows up as a draft that you send, edit or drop.
- **A memory you can open.** Correct a captain and it tells you what it learned. Click that to read its notes and change them.
- **A chief of staff.** Captains can give each other work and send back the result. Ask the chief for something, and it goes to whichever captain owns that job.
- **Your apps.** Connect Gmail, Google Calendar, Slack, Notion, GitHub, Linear and [a lot more](#connect-your-apps), then pick which captains can use them.
- **Routines that only wake for news.** Every few minutes, your machine looks for a new pull request, a failed build or a changed web page. The captain sleeps until there is one, so checking uses no tokens.
- **Ready-made captains.** Start from a chief of staff, inbox keeper, day planner, bug fixer, reviewer or changelog writer, and change what you like.
- **Drag to hand off.** Drop any thread on a captain and it joins that captain's crew.
- **Pixel faces.** They blink, doze off and wave when they need you. Pick one of 24, or let the captain draw itself.
- **Aura.** A captain at work gets one in its own color. The more threads it has running, the bigger it gets.
- **Ask from anywhere.** Press ⌥⌘K (Ctrl+Alt+K on Windows and Linux) and send a captain a message without leaving your thread. Type `@` and a name to switch, and point it at the thread you're in if you want.
- **Hover for the news.** What a captain is doing right now, the last thing it said, and what its crew is up to.
- **Sections.** Group threads by hand, with an icon and a color. Running threads collect under Working.
- **A calendar.** See every routine in the week ahead. Start from a ready-made one, such as a morning brief, or let a webhook wake a captain.
- **A Customize panel.** Big tiles, small tiles, tiny faces or a list. Full, compact or one-line threads. Turn off what you don't want.

| | |
| --- | --- |
| ![An egg in the sidebar, next to four captains](media/hatch.webp) | ![A captain's email draft in the chat, with Send, Edit and Drop](media/draft.webp) |

<img src="media/aura.gif" width="256" alt="Five captains in the sidebar. The ones that are working have a flickering pixel aura in their own color">

| | |
| --- | --- |
| ![Hovering a captain shows its last message and its threads](media/captains.webp) | ![Making a chief of staff: ready-made captains, face, color, name, job and routine](media/new-captain.webp) |

| | |
| --- | --- |
| ![Connect apps: Gmail and Google Calendar are connected, and two captains can use them](media/apps.webp) | ![A routine that checks every 10 minutes and only wakes the captain if a pull request is new or changed](media/routine.webp) |

## Install

You need [T3 Code](https://t3.codes) on desktop. Paste this into any T3 Code thread, and your agent does the rest:

```text
Install Captains for me: https://github.com/SoulSniper-V2/captains

Read install.sh first and tell me in a few lines what it does. Then run
it. It finds my T3 Code version by itself and takes a few minutes. When
it's done, give me the path it printed and the clicks that are left.
```

Or run it yourself:

```sh
curl -fsSL https://raw.githubusercontent.com/SoulSniper-V2/captains/main/install.sh | bash
```

Then, in T3 Code:

1. Open **View → Use Custom Frontend…**
2. Paste the path. It's already on your clipboard.
3. Choose **Trust and Use**.
4. For the dithered planet, pick **Moonlight** in **Settings → Appearance**.

It downloads the source of the T3 Code version you have, adds Captains and builds it into `~/t3code-captains`. If you don't have [Vite+](https://viteplus.dev/guide/), the tool T3 Code builds with, it keeps a private copy in `~/.captains` and leaves your shell alone. It also adds the Moonlight theme, unless you already have it, and a skill that teaches your agents how Captains works.

**Read the code before you trust it.** A custom frontend runs with your desktop app's permissions: it can read your conversations and run commands. That goes for this one too. Everything Captains adds is in [`src`](src).

To go back, choose **View → Restore Bundled Frontend**.

### Versions

Works with v0.1.17 and newer. If a new nightly changes the same lines Captains does, the installer builds the interface from the last version that fits, and you can run it again once Captains catches up. A [daily check](https://github.com/SoulSniper-V2/captains/actions/workflows/test.yml) tries the newest nightly.

The installer runs on macOS, Linux and Windows. On Windows, use Git Bash, which comes with [Git](https://git-scm.com/downloads/win).

It finds your version by itself, except for the Linux AppImage. For that one, or for any other version, add it at the end: `curl -fsSL https://raw.githubusercontent.com/SoulSniper-V2/captains/main/install.sh | bash -s -- 0.1.18`

### When T3 Code updates

The app updates itself. This frontend stays at the version you built, so run the installer again to catch up.

To remove everything, choose **View → Restore Bundled Frontend**, then delete `~/t3code-captains`, `~/.captains`, `~/.agents/skills/captains` and `~/.claude/skills/captains`. Your captains' own notes and faces are in `~/.t3-captains`.

## One captain, every machine

![Five captains hop from a computer that went off to one in the cloud](media/machines.webp)

Right-click a captain and choose **Lives on**. Tick any machine you have in T3 Code, or **A new cloud machine…**, and it moves in. The small lights on its tile show where it's awake.

You talk to it on one machine at a time. When that one goes away, the next takes over after about 6 seconds: same name, same notes, and the chat goes on where you were.

- **What moves with it:** its notes, the last messages, its routines and which apps it can use. The sidebar copies those while T3 Code is open.
- **What doesn't:** other files. A captain is told to push or send whatever has to survive.
- **Routines** run on one machine. The others check whether it's up and only then stand in. For that, one machine has to reach the other over https or Tailscale. If two machines lose sight of each other while both are running, a routine can run twice.
- Moving in costs one short message on the new machine. After that, a sleeping captain uses no tokens.

### In the cloud

Ask a captain to get itself a cloud machine. It uses [Instabox](https://instabox.sh): it tells you the price, waits for your yes, makes a machine with your version of T3 Code in about half a minute, and gives you a button to press. The smallest one is about $12 a month if it never sleeps, on top of a paid Instabox plan. You sign in to Claude or Codex there once, in the same card.

The steps are in a [skill](skills/captains/SKILL.md) that the installer adds to `~/.agents/skills` and `~/.claude/skills`, so any agent on your machine can do this, not only captains.

## Connect your apps

Press Connect when a captain asks for an app, or open **Apps** in the sidebar. The first time, it asks for a key from [Composio](https://dashboard.composio.dev), the service that handles the sign-ins. It has a free plan. After that, press Connect, sign in, and pick the captains that can use your apps.

- **Only the captains you pick get access**, and the threads they start. T3 Code's other threads don't.
- **Captains are told to ask first.** They can read and draft, and should show you anything before they send, post, delete or pay. That is an instruction, not a lock, so give access to captains you'd trust with it.
- **Your key** is stored on the device you typed it on, and as a secret in T3 Code's settings on each machine that has a captain with access. **Remove key** deletes it from the machines that are connected at that moment. To be sure, revoke it at Composio too.
- What a captain reads goes through Composio and to the model it runs on.

Already have an MCP server for something? Add it in **Settings → Tools**. That works without Composio.

## Triggers

![A trigger in the chat: a pixel bolt, a dotted wire and the captain it wakes. Under it, an email that just came in and the answer the captain drafted](media/trigger.webp)

Tell a captain what should wake it, in the chat or under **Routines and triggers…**:

> when Priya emails me, draft an answer

It writes a program that notices, tries it, and switches it on. Every line that program prints wakes the captain with what happened. So anything a program can see can be a trigger: an email from one person, a Slack message with a word in it, a red deploy, a price, a log line, a file, a sensor, a build that ends. Watching costs no tokens.

A card in the chat shows the trigger live. Test it, switch it off, or tell the captain what to change.

- **Three kinds.** A program that keeps listening, one that looks every few seconds, or one that wakes the captain when it ends.
- **Quiet by itself.** Things that happen together arrive as one message, the same thing never counts twice, and one trigger wakes a captain at most 12 times an hour. What it would miss while T3 Code is closed waits.
- **Once, if that's all you need.** "Tell me when it drops below 100" fires one time and stops by itself.
- **Quiet at night.** Say "not between 23:00 and 8:00", and what happens then arrives as one message in the morning. What the program calls urgent still gets through.
- **It tells you when it breaks.** The captain hears about it with the error, and fixes its own program.
- **What happened is never an order.** Text from outside reaches the captain marked as information, and it can't answer a question the captain asked you.

A small background process on that machine, the lookout, keeps the programs running, also after a restart. It's [one file](skills/captains/scripts/triggers.mjs), starts with the first trigger and removes itself after the last one. The programs run as you, like any command your agent runs, so ask your captain to show you one if you want to know what it does. Triggers stay on the machine they were made on.

## Routines that wait for news

Right-click a captain and choose **Routines and triggers…**. Under the time, set **Wake up** to *only if* a pull request changed, an issue is new, a GitHub Actions run failed, the main branch moved, a web page changed, or a command of your own prints something else than last time.

The check is a small shell script that T3 Code runs before each run. It compares a checksum with the last one, in `~/.t3-captains/watches`. The GitHub ones need [`gh`](https://cli.github.com) signed in on that machine. It works on macOS and Linux.

## The dithered planet

That's a theme called **Moonlight**. The installer adds it for you. It works without Captains too: to get only the theme, copy it over, then pick it in Settings → Appearance.

```sh
mkdir -p ~/.t3/userdata/themes && cp theme/moonlight.* ~/.t3/userdata/themes/
```

## Make it yours

`src/captains` is the whole feature. The faces are text grids in [`sprites.ts`](src/captains/sprites.ts), so drawing a new one takes a minute. Forks and pull requests are welcome.

Known gaps: the new text is English only, and it doesn't pass T3 Code's own lint rules for translation and styling.

## Thanks

To [Enzo](https://github.com/edlsh), whose fork found two bugs and fixed them. To [Julius Marminge](https://github.com/juliusmarminge), who built [custom frontends](https://github.com/pingdotgg/t3code/pull/51214), and to Theo and everyone at T3 Tools for keeping T3 Code open source.

MIT. Captains is © 2026 SoulSniper-V2. It's built on T3 Code's source, © 2026 T3 Tools Inc., so both names are in the license. See [LICENSE](LICENSE). The license covers the code, not the T3 Code name or logo.
