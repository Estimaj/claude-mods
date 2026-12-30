import { atom, read, update } from 'claude-code'
import type { EngineInterface, McpToolResult, Register, Timer } from 'claude-code'

import type { LiveUsage as Live, PullState as Pull, UsageWindow } from '../types'

const windows = atom(
  { plugin: 'usage-widget', key: 'windows' } as const,
  [] as UsageWindow[],
  { shape: 'windows-1' },
)

// The app's usage tool: the same spend and limit as the usage card.
const SERVER = 'ccd_session_mgmt'
const TOOL = 'get_usage'
// At most one read every five minutes. The file in data/ is shared by every session, so they do not each read.
const REFRESH_MS = 5 * 60_000
// The timer ticks each minute; a tick reads only when a read is due.
const TICK_MS = 60_000
// A read that has not answered within two minutes counts as stalled.
const STALL_MS = 2 * 60_000
// After a failed read the wait doubles each time: 2^3 = 8 times REFRESH_MS at most.
const MAX_FAILS = 3
// Older than this, the card shows the time of its reading.
const STALE_MS = 15 * 60_000

// Claude's orange for the spent squares; white marks the expected use.
const FILL = '#d97757'
const MARK = '#ffffff'
const CELLS = 10
// The share of the period (about three days into a month) before the projected mark means anything.
const MIN_SHARE = 0.1
// A cell and, after every cell but the last, a hair space: the narrowest gap that still shows.
const cell = (i: number): string => (i < CELLS - 1 ? '■\u200A' : '■')

type Budget = {
  percentUsed: number
  spent?: number
  limit?: number
  periodStart?: string
  periodEnd?: string
  updatedAt?: string
}
type Usage = {
  plan?: { extraUsage?: { enabled?: boolean; percentUsed?: number; spent?: string; monthlyLimit?: string } }
}

const live = atom({ plugin: 'usage-widget', key: 'live' } as const, null as Live | null)
const pull = atom(
  { plugin: 'usage-widget', key: 'pull' } as const,
  { askedAt: 0, fails: 0, isFlying: false } as Pull,
)

let timer: Timer | undefined

// The file in data/budget.json; null when missing or unreadable.
const readBudget = async (
  $: { fs: { read: (path: string) => Promise<string> }; plugin: { root: string } },
): Promise<Budget | null> => {
  try {
    const text = await $.fs.read(`${$.plugin.root}/data/budget.json`)
    return JSON.parse(text) as Budget
  } catch {
    return null
  }
}

// The share of the period that has passed (0 to 1), or null without bounds.
const elapsedShare = (budget: Budget, now: number): number | null => {
  if (!budget.periodStart || !budget.periodEnd) return null
  const start = Date.parse(budget.periodStart)
  const end = Date.parse(budget.periodEnd)
  if (!(end > start)) return null
  return Math.min(1, Math.max(0, (now - start) / (end - start)))
}

// The calendar month (UTC) that a reading falls in.
const period = (at: number): { periodStart: string; periodEnd: string } => {
  const d = new Date(at)
  const start = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)
  const end = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1)
  return { periodStart: new Date(start).toISOString(), periodEnd: new Date(end).toISOString() }
}

// The spend in the tool's JSON answer; null when the answer has none.
const parse = (result: McpToolResult, at: number): Live | null => {
  if (result.isError) return null
  const text = [...result.content].reverse().find(block => block.type === 'text')?.text
  if (text === undefined) return null
  let body: Usage
  try {
    body = JSON.parse(text) as Usage
  } catch {
    return null
  }
  const extra = body.plan?.extraUsage
  if (extra?.enabled !== true || typeof extra.percentUsed !== 'number') return null

  return { percentUsed: extra.percentUsed, spent: Number(extra.spent), limit: Number(extra.monthlyLimit), at }
}

// Writes the reading to data/budget.json, the cache every session reads first.
const save = async ($: EngineInterface, reading: Live): Promise<void> => {
  const body: Budget = {
    percentUsed: reading.percentUsed,
    spent: reading.spent,
    limit: reading.limit,
    ...period(reading.at),
    updatedAt: new Date(reading.at).toISOString(),
  }
  await $.fs.write(`${$.plugin.root}/data/budget.json`, `${JSON.stringify(body, null, 2)}\n`)
}

const readUsage = async ($: EngineInterface): Promise<Live | null> =>
  parse(await $.mcp.call(SERVER, TOOL, {}), await $.clock.now())

// One read of the usage tool. A failure makes the next attempt wait longer.
const pullOnce = async ($: EngineInterface): Promise<void> => {
  const askedAt = await $.clock.now()
  await update($, pull, s => ({ ...s, askedAt, isFlying: true }))

  const reading = await readUsage($).catch(() => null)
  if (reading === null) {
    await update($, pull, s => ({ ...s, fails: Math.min(MAX_FAILS, s.fails + 1), isFlying: false }))
    return
  }

  await update($, live, () => reading)
  await update($, pull, s => ({ ...s, fails: 0, isFlying: false }))
  await save($, reading).catch(() => undefined)
}

// Runs each minute while the timer is on. Takes a fresh reading from the file if one exists, and reads only when none is fresh.
const tick = async ($: EngineInterface): Promise<void> => {
  const now = await $.clock.now()
  const state = await read($, pull)
  if (state.isFlying && now - state.askedAt < STALL_MS) return

  const shared = await readBudget($)
  const sharedAt = shared?.updatedAt === undefined ? NaN : Date.parse(shared.updatedAt)
  if (shared !== null && now - sharedAt < REFRESH_MS) {
    await update($, live, () => ({
      percentUsed: shared.percentUsed,
      spent: shared.spent,
      limit: shared.limit,
      at: sharedAt,
    }))
    return
  }

  const wait = REFRESH_MS * 2 ** Math.min(MAX_FAILS, state.fails)
  if (state.askedAt > 0 && now - state.askedAt < wait) return

  await pullOnce($)
}

// Starts the minute tick once per session.
const start = ($: EngineInterface): void => {
  if (timer !== undefined) return
  timer = $.clock.every(TICK_MS, () => {
    void tick($).catch(() => undefined)
  })
}

const stop = (): void => {
  timer?.cancel()
  timer = undefined
}

// The local time of day, HH:MM.
const clock = (at: number): string => new Date(at).toTimeString().slice(0, 5)

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const usage = await $.session.usage()
    await update($, windows, () => usage.rateLimits)
    start($)
    void tick($).catch(() => undefined)

    return next(e)
  })

  on('session.end', async (_$, e, next) => {
    stop()

    return next(e)
  })

  // Keeps the bar current: fires when a rate-limit window moves a whole point.
  on('session.measure', async ($, e, next) => {
    if (e.changed.includes('rateLimits')) {
      await update($, windows, () => e.rateLimits)
    }

    return next(e)
  })

  // The cell to the right of the message box. Sizes count in character cells.
  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    if (e.props.maxColumns < 28) {
      return next(e)
    }

    const list = await read($, windows)
    const budget = await readBudget($)
    const reading = await read($, live)
    const latest =
      reading ??
      (budget === null ? null : { percentUsed: budget.percentUsed, at: Date.parse(budget.updatedAt ?? '') })
    const percent =
      list.length > 0 ? Math.max(...list.map(w => w.percentUsed)) : latest?.percentUsed
    if (percent === undefined || percent === null) {
      return next(e)
    }

    const pct = Math.min(100, Math.max(0, Math.round(percent)))
    const filled = Math.round((pct / 100) * CELLS)

    // The white square: where spend ends the period if it keeps the pace of the period so far.
    // Only for the monthly spend, and not in the first few days, when one day's spend moves it too far.
    const now = await $.clock.now()
    const share = budget ? elapsedShare(budget, now) : null
    const onCourse = list.length === 0 && share !== null && share >= MIN_SHARE ? Math.min(100, percent / share) : null
    const mark = onCourse === null ? -1 : Math.min(CELLS - 1, Math.floor((onCourse / 100) * CELLS))

    // Spend older than STALE_MS shows the time it was read.
    const stale = list.length === 0 && latest !== null && now - latest.at > STALE_MS

    const { Box, Text } = $.ui.resolve(e)

    return (
      <Box alignItems="center">
        {Array.from({ length: CELLS }, (_, i) =>
          i === mark ? (
            <Text key={String(i)} color={MARK}>{cell(i)}</Text>
          ) : i < filled ? (
            <Text key={String(i)} color={FILL}>{cell(i)}</Text>
          ) : (
            <Text key={String(i)} dimColor>{cell(i)}</Text>
          ),
        )}
        <Text> {pct}%</Text>
        {stale && latest !== null && <Text dimColor> {clock(latest.at)}</Text>}
      </Box>
    )
  })
}
