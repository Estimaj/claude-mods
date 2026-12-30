import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, Timer } from 'claude-code'

import { schedule } from './schedule'

// Whether a reminder is due. While it is, the glass above the usage bar shows.
const isDue = atom({ plugin: 'drink-water', key: 'isDue' } as const, false)

// The time of the last drink. In the store, so every session and every reload shares it.
const LAST_KEY = 'drink-water.lastDrinkAt'
// The reminder an alert was raised for. Sessions sharing the store alert once per reminder.
const ALERT_KEY = 'drink-water.alertedFor'
// How often the count is checked.
const TICK_MS = 30_000

// The water button: its key, and the columns it needs at least.
const GLASS_KEY = 'glass'
const BUTTON_COLUMNS = 12

let timer: Timer | undefined

const lastDrink = async ($: EngineInterface): Promise<number | null> => {
  const value = await $.store.get(LAST_KEY)
  return typeof value === 'number' ? value : null
}

// Alerts once for one reminder: a toast, and a native notification, however many sessions are open.
const alertOnce = async ($: EngineInterface, dueAt: number): Promise<void> => {
  const held = await $.store.get(ALERT_KEY, { isVersioned: true })
  if (held.value === dueAt) return

  const { isSet } = await $.store.set(ALERT_KEY, dueAt, { ifVersion: held.version })
  if (!isSet) return

  $.ui.toast('💧 Time for a glass of water', { timeoutMs: 6000 })
  void $.ui.notify('Time for a glass of water', { title: 'Drink water', key: 'drink-water' }).catch(() => undefined)
}

// Works out whether a reminder is due, shows or hides the row, and alerts once when one falls due.
const sync = async ($: EngineInterface): Promise<void> => {
  const now = await $.clock.now()
  const { dueAt, isDue: due } = schedule(now, await lastDrink($))

  if ((await read($, isDue)) !== due) {
    await update($, isDue, () => due)
  }
  if (due) {
    await alertOnce($, dueAt)
  }
}

// The click: the drink is now, so the count starts again and the row goes.
const drink = async ($: EngineInterface): Promise<void> => {
  await $.store.set(LAST_KEY, await $.clock.now())
  await sync($)
}

const start = ($: EngineInterface): void => {
  if (timer !== undefined) return
  timer = $.clock.every(TICK_MS, () => {
    void sync($).catch(() => undefined)
  })
}

const stop = (): void => {
  timer?.cancel()
  timer = undefined
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    start($)
    // Awaited, so the row draws the right state from the first frame.
    await sync($).catch(() => undefined)

    return next(e)
  })

  on('session.end', async (_$, e, next) => {
    stop()

    return next(e)
  })

  // A glass of water floating above the usage bar. Shown only while a reminder is due; a click resets the count.
  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    // Only the terminal and the desktop can draw a Client; VS Code and the mobile apps have none.
    if ((e.surface !== 'terminal' && e.surface !== 'desktop') || e.props.maxColumns < BUTTON_COLUMNS) {
      return next(e)
    }
    if (!(await read($, isDue))) {
      return next(e)
    }

    const { Box, Client } = $.ui.resolve(e)

    // The cell takes no width (nothing in flow). The glass floats up from where the cells start, over the usage bar.
    return (
      <Box position="absolute" anchor="above" left={0}>
        <Client key={GLASS_KEY} module="./glass.tsx" />
      </Box>
    )
  })

  // The glass posts a click from its surface module: the drink is now, so the count starts again.
  on('ui.message', async ($, e, next) => {
    const data = e.data as { kind?: unknown } | null

    if (e.element === GLASS_KEY && data?.kind === 'drink') {
      await drink($)
    }

    return next(e)
  })
}
