# cache-guard

Part of [claude-mods](../README.md), a set of three independent plugins. Install only this one.

A fork of [cache-tax](https://github.com/karanb192/cache-tax) 2.8.0 (MIT, by Karan Bansal). It keeps cache-tax's guard, status row and options. It changes one thing: the keep-warm ping asks for a **handoff note** instead of the one-word reply "warm", and each note is saved to a file.

### What it looks like

When the prompt cache has gone cold, a card appears above the prompt box. It disappears when the cache is warm again.

```
CACHE TAX
The prompt cache is cold
The prompt cache went cold 0m ago.

Send it now                      A warm turn
$0.02                            $0.00
████████████████████             ▏
re-writes up to 82,079 tokens    what it would have cost

[ Start fresh ]   Show cache status
```

### Features

- **Cold-send guard.** After the cache expires, sending re-writes the whole conversation and costs real money. Before that send goes out, you get "Send anyway / Don't send" with the estimated cost.
- **The card.** Shows the cost of sending now against a warm turn, with **Start fresh** (writes the handoff and copies it, so you can `/clear` and paste it) and **Show cache status**.
- **Handoff note.** The status row has a **Copy handoff** button (**Handoff** in the terminal), and `/cache-tax handoff` does the same. The note is copied to the clipboard and saved to `$TMPDIR/cache-tax-handoff-<session id>.md`.
- **Keep-warm with handoff.** `/keepwarm 2h` keeps the cache warm for two hours. Each ping saves the latest handoff note, so you have a current one when you come back.
- **Options.** `Cache lifetime` (seconds; `0` makes the cache cold at once, for testing) and `Cache Tax look` (`card`, the default, or `classic` for cache-tax's original row and question).

### Install

```bash
claude plugin marketplace add Estimaj/claude-mods
```

Then:

```bash
claude plugin install cache-guard@claude-mods
```

Do not run it alongside cache-tax: both register `/keepwarm` and `/cache-tax`.

### Notes

- A handoff note is longer than a one-word reply, so each keep-warm ping costs more output tokens. The **Ping floor** option limits that spend; set it to 0 to remove the limit.
- Tested in the Claude desktop app and in the terminal.

### Development

```bash
claude plugin validate .
claude plugin test .
npx -p typescript tsc -p .
```

The suite has 827 tests: cache-tax's 807, which run in the classic look (a wrapper around `test` in `tests/register.test.ts` sets it), plus 20 for the changes in this fork. `.claude-plugin/types/` is written by Claude Code when the plugin loads; the typecheck reads it.

- `hooks/register.ts` holds the changes: the handoff ping, the saved note, the Copy handoff button, the card and `/cache-tax handoff`.
- `LICENSE` is cache-tax's MIT license, which applies to this fork.
