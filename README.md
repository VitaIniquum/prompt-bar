# prompt-bar

A Claude Code mod that adds one bar above the prompt box:

- Rings for context window use, the 5-hour limit and the 7-day limit.
- Prompt cache state: `warm Nm` with minutes left, or `cold`.
- **✦ Master prompt** button: rewrites the draft in the prompt box into a stronger prompt. It does not send it; you read it first. Only this button calls the model.

The bar itself makes no model calls. It reads Claude Code's own usage figures.

## Install

Copy the `prompt-bar` folder into your skills folder, then start a new Claude Code session:

```powershell
Copy-Item -Recurse prompt-bar "$env:USERPROFILE\.claude\skills\"
```

## Use

Click **Master prompt**, or in the terminal press `ctrl+x` then `tab`, then `m`.

## Test

```powershell
claude plugin test prompt-bar
```

## License

GPL-3.0. You may change it, but changes must stay under GPL-3.0 with source published and this notice kept.
