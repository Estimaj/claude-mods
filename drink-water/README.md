# drink-water

Part of [claude-mods](../README.md), a set of three independent plugins. Install only this one. It runs in the Claude desktop app and in the terminal.

A water reminder. A 💧 Water button appears above the usage bar when a drink is due. Click it to reset the count.

### Desktop app

- The 💧 Water pill floats above the usage bar. Its border lights up when you hover over it, and a click records the drink.
- When a reminder falls due, you get a toast and a native desktop notification.

### Terminal

- The same button, drawn in text above the usage bar.
- Pressing it needs mouse clicks to reach the plugin. I haven't checked this in a terminal yet.

```
              ╭──────────╮
              │ 💧 Water │     ← shows only when a drink is due
              ╰──────────╯
■■■■■■■■□□ 72%
[ prompt box ]
```

### Features

- A reminder is due every 30 minutes between 08:00 and 18:00, local time. The first one falls 30 minutes after your last drink, or at 08:00 if there is no last drink.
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
