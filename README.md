# prompt-bar: a status bar for Claude Code

prompt-bar is a Claude Code mod that adds one row above the prompt box. It shows how full your context window is, how much of your 5-hour and 7-day usage limits you have used, and whether the prompt cache is still warm. It also has one button, **✦ Master prompt**, that rewrites your draft into a stronger prompt and puts it back in the box for you to read before you send.

The bar only reads figures Claude Code already has. It makes no model calls. Only a press of Master prompt calls the model.

## Why prompt-bar?

Working in Claude Code leaves you guessing:

- ❌ Usage limits hit without warning mid-task
- ❌ Context fills up and replies slow down or compaction starts
- ❌ The prompt cache goes cold and the next request re-sends the whole conversation at full cost
- ❌ Checking any of this means running a command or opening a panel
- ❌ Better prompts take extra typing and a second pass

prompt-bar solves this:

- ✅ **Limits in view**: 5-hour and 7-day rings show how much you have used
- ✅ **Context in view**: the context ring shows how full the window is
- ✅ **Cache in view**: `warm` with minutes left, or `cold`
- ✅ **Stronger prompts**: Master prompt rewrites your draft and leaves it in the box for you to read before you send
- ✅ **No extra calls**: the bar reads figures Claude Code already has; only Master prompt calls the model

## What you see

Left to right, one row:

- **Context ring and %**: share of the model's context window in use, from `session.usage().context.percent`.
- **5h ring and %**: share of the 5-hour window used, from the `five_hour` entry in `rateLimits`.
- **7d ring and %**: share of the 7-day window used, from `seven_day`.
- **Cache label**: `warm 53m` while the cache is live, with minutes left computed from the engine's `expiresAt`. `cold` otherwise.
- **✦ Master prompt**: the rewrite button. Its label turns to `Rewriting…` while the call is in flight.

Before the first response there are no readings. The rings show empty, the figures show `–`, and the cache shows `cold`. The bar never shows a fake 0%.

![prompt-bar live screenshot](images/screenshot.png)

*The bar in Claude Code, showing 20% context, 16% of the 5-hour limit, 23% of the 7-day limit, a warm 60-minute cache, and the Master prompt button.*

## How Master prompt works

1. Type a draft in the prompt box and press **✦ Master prompt**.
2. The mod reads the draft with `prompt.read`. An empty draft shows a toast and makes no call.
3. It sends the draft once to the session's current model, inside `<draft>` tags, with a system prompt that says to rewrite, not answer, and to return only the rewritten prompt.
4. If the model answers, the mod writes the result into the box with `prompt.fill`, replacing the draft. Nothing is sent.
5. If you typed while the model was working, it does not overwrite your text. It copies the new prompt to the clipboard and shows a toast.
6. A second press while a call is running does nothing.

Each press uses your normal Claude usage and nothing more.

## How the numbers are read

Every figure comes from Claude Code's own session data. prompt-bar does not estimate or count tokens itself.

| Bar item | Source | Notes |
|---|---|---|
| Context % | `session.usage().context.percent` | Share of the model's context window. Absent before the first response. |
| 5h % | `rateLimits` entry `five_hour`, `percentUsed` | Empty before the first API response. |
| 7d % | `rateLimits` entry `seven_day`, `percentUsed` | Same as 5h. |
| Cache | `promptCache.isWarm`, `promptCache.expiresAt`, `promptCache.ttl` | Minutes left = `expiresAt` minus the current clock. |

The bar redraws on two triggers: a completed turn or a one-point move in a limit (`session.measure`), and a 30-second timer so the cache minutes count down between turns.

## Requirements

- Claude Code with mod support (plugins that register `ui.render` hooks).
- Windows, macOS or Linux. The install line below is PowerShell; on macOS or Linux copy the folder to `~/.claude/skills/` instead.
- Nothing else. The mod has no npm, pip or system dependencies.

## Install

Copy the `prompt-bar` folder into your skills folder, then start a new Claude Code session:

```powershell
Copy-Item -Recurse prompt-bar "$env:USERPROFILE\.claude\skills\"
```

## Use

Click **Master prompt**. In the terminal, press `ctrl+x` then `tab`, then `m`.

Typical flow:

1. Type a rough idea: `fix the login bug`.
2. Press **✦ Master prompt**. The button reads `Rewriting…`.
3. Read the expanded draft in the box. Edit it if you like.
4. Press Enter to send it yourself.

## Troubleshooting

- **Bar missing after install**: start a new session. Mods load at session start, not mid-session.
- **Figures show `–`**: no API response yet in this session. Send one message first.
- **Cache shows `cold` right after a reply**: the cache may have expired between turns. The cache lifetime is set by the engine (`ttl` is `5m` or `1h`); a `5m` cache expires sooner.
- **Master prompt does nothing**: the box is empty, or a call is already running. An empty draft shows a toast.
- **Master prompt toast says the call failed**: the draft is unchanged. Check your plan limits; the call counts against them like any other request.
- **Clipboard was overwritten**: you typed during the rewrite, so the mod copied the result instead of replacing your text. Paste it where you need it.

## Development

Layout:

```
prompt-bar/
  .claude-plugin/plugin.json   name, version, description
  hooks/hooks.json             points at the hooks module
  hooks/register.tsx           the bar, the button and the event hooks
  tests/bar.test.tsx           six tests, run with claude plugin test
```

Edit `register.tsx` and save. A running session reloads the mod after the current turn ends.

Run the tests:

```powershell
claude plugin test prompt-bar
```

Expected: `6 pass, 0 fail`.

Check the manifest and hooks:

```powershell
claude plugin validate prompt-bar
```

The validator also reports plugin-directory warnings (README, LICENSE, icon). They do not block running the mod.

## Known gaps

- The button hotkey `m` works only when the band has focus. There is no shortcut from the composer.
- Master prompt rewrites the whole draft. It does not offer a diff or undo; the previous draft is lost once replaced, unless it is still on your clipboard.
- No settings. The rewrite instructions are fixed in `register.tsx`.
- The rewrite uses your session's model. There is no cheaper-model option yet.

## Test

```powershell
claude plugin test prompt-bar
```

## What was tested

- Six automated tests (`claude plugin test`): both surfaces show the figures with no model call, one call per press, empty-state labels, and the draft left alone on an empty draft, a failed call, and a mid-call edit. All pass.
- TypeScript type-check of the mod: passes.
- A live headless session on Haiku: real usage figures came through, and a real rewrite call returned a full prompt.

Not yet verified: how the bar draws in the terminal and the desktop app, and pressing the button inside the real prompt box.

## Limits and known risks

- **Cache lifetime** comes from the engine. If your plan reports a 5-minute cache, the countdown is 5 minutes, not an hour.
- **Hotkey**: in the terminal, `m` works only while the band has focus (`ctrl+x` then `tab`). Clicking always works.
- **Clipboard**: the fallback writes to your clipboard when the box refuses the text. A toast announces it, but it does overwrite what was there.
- **Model choice**: Master prompt uses the session's current model. A large model costs more usage per press.

## License

GPL-3.0. You may change it, but changes must stay under GPL-3.0, with source published and this notice kept. See [LICENSE](LICENSE).
