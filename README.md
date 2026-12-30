# claude-mods

Three small, independent Claude Code plugins ("mods"). Each one is a separate plugin: install only the ones you want.

They run in the **Claude desktop app** and in the **terminal**. Each section below covers both.

| Plugin | What it does | Desktop app | Terminal |
|---|---|---|---|
| [cache-guard](cache-guard/README.md) | Asks before a send that would re-write an expired prompt cache, shows the cost, and turns the keep-warm ping into a handoff note | A card above the prompt box while the cache is cold, and a "Needs your input" question before a cold send | The same card in text, and a **Handoff** button on the status row |
| [usage-widget](usage-widget/README.md) | Shows how much of your usage limit is spent | A bar beside the prompt box | The same bar, drawn in text |
| [drink-water](drink-water/README.md) | Reminds you to drink 30 minutes after each drink, between 08:00 and 18:00 | A 💧 Water button above the usage bar, plus a desktop notification | The same button, if the terminal passes mouse clicks through |

## Install

Add this marketplace once on each machine:

```bash
claude plugin marketplace add Estimaj/claude-mods
```

Then install the plugin you want:

```bash
claude plugin install cache-guard@claude-mods
claude plugin install usage-widget@claude-mods
claude plugin install drink-water@claude-mods
```

Start a new session, or run `/reload-plugins`, to load them. To remove one:

```bash
claude plugin uninstall cache-guard@claude-mods
```

Requirements: Claude Code 2.1.287 or later for cache-guard. The other two need no setup.

**Cloud sessions:** these plugins are installed on your machine, so they run in the desktop app and the terminal.

---

## cache-guard

A fork of [cache-tax](https://github.com/karanb192/cache-tax) 2.8.0 (MIT, by Karan Bansal). It keeps cache-tax's guard, status row and options. It changes one thing: the keep-warm ping asks for a **handoff note** instead of the one-word reply "warm", and each note is saved to a file.

### Desktop app

- When the prompt cache has gone cold, a card appears above the prompt box. It disappears when the cache is warm again.
- The card shows **Send it now** (orange) against **A warm turn** (green), the cost of each, and the buttons **Start fresh** and **Show cache status**.
- Sending while cold asks **Needs your input**: "Send anyway" or "Don't send", with the cost.
- The status row has a **Copy handoff** button.

![The cache-guard card above the prompt box, with the Needs your input question](docs/cache-guard-card-desktop.png)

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

---

## usage-widget

A bar beside the prompt box that shows how much of your usage limit is spent.

### Desktop app

![The usage bar beside the prompt box in the desktop app](docs/usage-widget-desktop.png)

*Illustration of the desktop app: the bar beside the prompt box, with the percentage.*

### Terminal

The same bar, drawn in text beside the prompt box. Colours don't show in a text block.

```
■■■■■■■■■■ 72%
```

### Reading the bar

- Orange cells are spent. Grey cells are left.
- A white cell marks where month-end spend will land if the current pace holds. It appears only for monthly spend, and only after about 10% of the month has passed.
- When a monthly-spend reading is more than 15 minutes old, the time it was taken shows after the percentage.
- It hides in a narrow prompt box, under 28 columns.

### Features

- Shows the highest of your rate-limit windows (five-hour and weekly) when Claude Code reports them.
- Shows monthly extra-usage spend from the usage tool. That figure needs extra usage enabled on your plan.
- Reads the usage tool at most every five minutes. Sessions on the same machine share the reading through `data/budget.json`, so they do not each read. A failed read waits longer before retrying.

### Install

```bash
claude plugin marketplace add Estimaj/claude-mods
```

Then:

```bash
claude plugin install usage-widget@claude-mods
```

### Notes

- `data/budget.json` is created on each machine when the widget runs. It is not in this repository and is not shared between machines.

---

## drink-water

A water reminder. A 💧 Water button appears above the usage bar when a drink is due. Click it to reset the count.

### Desktop app

- The 💧 Water pill floats above the usage bar. Its border lights up when you hover over it, and a click records the drink.
- When a reminder falls due, you get a toast and a native desktop notification.

![Illustration of the Water pill above the usage bar, resting and hovered](docs/drink-water-pill.svg)

*Illustration, not a screenshot: drawn from the plugin's code. It shows the pill in its two states, and in place above the usage bar.*

### Terminal

- The same button, drawn in text above the usage bar.
- In the terminal, the button needs mouse clicks.

```
                          ╭──────────╮
                          │ 💧 Water │   ← shows only when a drink is due
                          ╰──────────╯
╭──────────────────────────────────────────────╮
│ Type / for commands                          │
╰──────────────────────────────────────────────╯
Haiku 5.5                       ■■■■■■■■■■ 72%
```

### Features

- A reminder falls due 30 minutes after your last drink, between 08:00 and 18:00, local time. With no drink yet, the first one falls at 08:00. Once a reminder is due, the button stays until you click it. From 18:00 there are no reminders until 08:00 the next day.
- Clicking the button records the drink and starts the count again.
- Each reminder alerts once, however many sessions are open.
- Works in the desktop app and the terminal. VS Code and the mobile apps don't show the button.

### Install

```bash
claude plugin marketplace add Estimaj/claude-mods
```

Then:

```bash
claude plugin install drink-water@claude-mods
```

### Notes

- The button floats above the usage bar, so it looks best with **usage-widget** installed too.
- The last-drink time is stored by Claude Code on this machine, so each machine keeps its own count.
