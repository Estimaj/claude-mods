# Cache Guard v2

Cache Guard v2 is a fork of [cache-tax](https://github.com/karanb192/cache-tax) 2.8.0 (MIT, by Karan Bansal). It keeps cache-tax's cold-send guard, status row, card and options. The one change: the keep-warm ping now asks for a **handoff note** instead of the one-word reply "warm", and each ping's reply is saved as a file.

## What changed from cache-tax

- **The ping request.** The fork is sent the handoff request from our cache-guard mod instead of "Reply with the single word: warm". The fork still reads the cached prefix, so the warm check, the ping timer and the idle budget work as before.
- **Saving the note.** Each answered ping writes its reply to `$TMPDIR/cache-tax-handoff-<session id>.md`, replacing the previous one. A toast names the file. Nothing is copied to the clipboard, so a ping never overwrites what you copied.
- **A handoff on demand.** The status row has a **Copy handoff** button (**Handoff** in the terminal) once the session has a conversation, with or without keep-warm. `/cache-tax handoff` does the same from the prompt, with its result printed. Both fork the conversation, save the note to the same file, and copy it to the clipboard. The row shows a button, not keep-warm text, when no window runs.
- **Cache lifetime (testing).** An option that sets the cache lifetime in seconds, for testing. `0` makes the cache cold at once. Off by default.
- **Nothing else.** The guard, the `/cache-tax` card, the band and status row, the price tables, the Prices, Display, Headless, Auto keepwarm and Ping floor options, and `$.cacheTax.status()` are cache-tax's, unchanged.

## The cold card

The default look (**Cache Tax look: card**) is a card above the prompt, shown only while the prompt cache is cold. It shows the cost to send now against a warm turn, and two buttons:

- **Start fresh** writes the handoff and copies it, so you can `/clear` and paste it.
- **Show cache status** shows the `/cache-tax` card.

A cold send still goes through the same short question as cache-tax's guard (Send anyway / Don't send). The message is not held or dropped by a hook, so there is no blocked-prompt error.

A cold message is held, not asked about: the prompt is dropped with the reason, and the message appears on the card until you choose. A second message while one is held is refused. `/clear` forgets a held message.

Set **Cache Tax look** to `classic` for the old cache-tax row and question dialog. A headless run (`claude -p`) has no card, so it keeps the question.

## Cost

A handoff note is much longer than a one-word reply, so each ping costs more output tokens. Output is priced in the ping's cost, so the idle budget (Ping floor) reaches its limit sooner. Set Ping floor to 0 to remove that limit.

## Install and run

Do not run this alongside cache-tax. Both register `/keepwarm` and `/cache-tax`.

For one session, from this folder:

```bash
claude --plugin-dir .
```

Then either press **Copy handoff** on the row, or run `/cache-tax handoff`. To keep the handoff refreshed while you are away, arm a window with `/keepwarm 2h`; the first automatic handoff is saved after the first ping, 50 minutes later (or at the period you set with `every`).

## Desktop app

The button and the band are drawn for the desktop surface too: the row uses the desktop icon, and a press copies to the desktop app's clipboard. The tests cover both surfaces, but the desktop app has not been run with this plugin yet. Check the desktop app's plugin loading before relying on it.

## Testing in a fresh session

The **Cache lifetime (testing)** option sets how many seconds the cache lives from its last request. `0` makes it cold at once, so a fresh session shows the cold state, the handoff button and the guard without an hour's wait. Empty, the default, uses Claude Code's own lifetime. The test suite runs with the default empty.


## Development

```bash
claude plugin validate .claude-plugin/plugin.json
claude plugin test .
npx -p typescript tsc -p .
```

The suite has 827 tests: cache-tax's 807, which run in the classic look (a wrapper around `test` in `tests/register.test.ts` sets it), plus 20 for the v2 changes at the end of that file: the handoff, the restart, the button's surface, the cache lifetime, and the cold card. The typecheck reads the engine declarations in `.claude-plugin/types/`, which Claude Code writes when it loads the plugin.

## Files

- `hooks/register.ts` holds the changes: `PING_PROMPT`, `saveHandoff`, `runHandoff`, the button in the AbovePrompt render, and `/cache-tax handoff`.
- `LICENSE` is cache-tax's MIT license, which applies to this fork.
