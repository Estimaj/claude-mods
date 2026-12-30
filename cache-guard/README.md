# cache-guard

Part of [claude-mods](../README.md), a set of three independent plugins. Install only this one. It runs in the Claude desktop app and in the terminal.

A fork of [cache-tax](https://github.com/karanb192/cache-tax) 2.8.0 (MIT, by Karan Bansal). It keeps cache-tax's guard, status row and options. It changes one thing: the keep-warm ping asks for a **handoff note** instead of the one-word reply "warm", and each note is saved to a file.

### Desktop app

- When the prompt cache has gone cold, a card appears above the prompt box. It disappears when the cache is warm again.
- The card shows **Send it now** (orange) against **A warm turn** (green), the cost of each, and the buttons **Start fresh** and **Show cache status**.
- Sending while cold asks **Needs your input**: "Send anyway" or "Don't send", with the cost.
- The status row has a **Copy handoff** button.

![The cache-guard card above the prompt box, with the Needs your input question](../docs/cache-guard-card-desktop.png)

*Illustration of the desktop app: the card above the prompt box while the cache is cold, and the question before a cold send.*

### Terminal

- The same card, in text. The picture at its left is replaced by `[>]`, and the cost bars are one row high.
- The status row's button is labelled **Handoff**.
- The cold-send question is the same, and so is `/cache-tax handoff`.

```
[>] CACHE TAX
    The prompt cache is cold
    The prompt cache went cold 0m ago.

Send it now                                 A warm turn
$0.02                                       $0.00
████████████████████                        ▏
re-writes up to 82,079 tokens at $0.2/MTok  what it would have cost

[ Start fresh ]   Show cache status
```

### Features

- **Cold-send guard.** After the cache expires, sending re-writes the whole conversation and costs real money. Before that send goes out, you get "Send anyway / Don't send" with the estimated cost.
- **The card.** Shows the cost of sending now against a warm turn, with **Start fresh** (writes the handoff and copies it, so you can `/clear` and paste it) and **Show cache status**.
- **Handoff note.** **Copy handoff** (or **Handoff** in the terminal) and `/cache-tax handoff` both copy the note to the clipboard and save it to `$TMPDIR/cache-tax-handoff-<session id>.md`.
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

### Development

```bash
claude plugin validate .
claude plugin test .
npx -p typescript tsc -p .
```

The tests cover both looks. cache-tax's original tests run in the classic look (a wrapper around `test` in `tests/register.test.ts` sets it), and the tests for this fork's changes cover the card, the handoff note and `/cache-tax handoff`. `.claude-plugin/types/` is written by Claude Code when the plugin loads; the typecheck reads it.

- `hooks/register.ts` holds the changes: the handoff ping, the saved note, the Copy handoff button, the card and `/cache-tax handoff`.
- `LICENSE` is cache-tax's MIT license, which applies to this fork.
