// When the next drink reminder falls due. Plain functions with no engine imports, so they can be tested on their own.

// Reminders run from 08:00 to 18:00, local time.
export const OPEN_HOUR = 8
export const CLOSE_HOUR = 18
// Each drink starts a count of this many milliseconds.
export const INTERVAL_MS = 30 * 60_000

// The local time of `hour` on the day of `from`, `days` days later.
export const onDay = (from: number, hour: number, days = 0): number => {
  const d = new Date(from)
  d.setDate(d.getDate() + days)
  d.setHours(hour, 0, 0, 0)
  return d.getTime()
}

// The next reminder's time (dueAt), and whether it is due now.
// The count runs from the last drink (null when none is known) and never starts before the window opens.
// From the close onward there is no reminder until the next day's opening.
export const schedule = (now: number, last: number | null): { dueAt: number; isDue: boolean } => {
  const opens = onDay(now, OPEN_HOUR)
  const closes = onDay(now, CLOSE_HOUR)
  const dueAt = Math.max((last ?? 0) + INTERVAL_MS, opens)

  if (now >= closes || dueAt >= closes) {
    return { dueAt: onDay(now, OPEN_HOUR, 1), isDue: false }
  }
  return { dueAt, isDue: now >= dueAt }
}
