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

## Install

Copy the `prompt-bar` folder into your skills folder, then start a new Claude Code session:

```powershell
Copy-Item -Recurse prompt-bar "$env:USERPROFILE\.claude\skills\"
```

## Use

Click **Master prompt**. In the terminal, press `ctrl+x` then `tab`, then `m`.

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
