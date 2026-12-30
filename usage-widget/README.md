# usage-widget

Part of [claude-mods](../README.md), a set of three independent plugins. Install only this one. It runs in the Claude desktop app and in the terminal.

A bar beside the prompt box that shows how much of your usage limit is spent.

### Desktop app

![The usage bar beside the prompt box in the desktop app](../docs/usage-widget-desktop.png)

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
