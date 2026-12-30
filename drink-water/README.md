# drink-water

Part of [claude-mods](../README.md), a set of three independent plugins. Install only this one. It runs in the Claude desktop app and in the terminal.

A water reminder. A 💧 Water button appears above the usage bar when a drink is due. Click it to reset the count.

### Desktop app

- The 💧 Water pill floats above the usage bar. Its border lights up when you hover over it, and a click records the drink.
- When a reminder falls due, you get a toast and a native desktop notification.

![Illustration of the Water pill above the usage bar, resting and hovered](../docs/drink-water-pill.svg)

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
