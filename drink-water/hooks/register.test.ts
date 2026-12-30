import { expect, mock, test } from 'claude-code/testing'

const BESIDE = {
  plugin: 'drink-water',
  component: 'BesidePrompt',
  props: {
    maxColumns: 20,
    floatRows: 10,
    floatColumns: 40,
    isWorking: false,
    view: {},
  },
} as const

// Local clock time on 2026-12-29.
const at = (h: number, m = 0) => new Date(2026, 11, 29, h, m, 0, 0).getTime()
const LAST = 'drink-water.lastDrinkAt'
const GLASS_KEY = 'glass'

test('no reminder before 08:00', async ($, on) => {
  mock.clock(on, { now: at(7, 0) })
  mock.store(on)

  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('ui.toast', () => ({ value: undefined }))
  on('ui.notify', () => ({ value: { isSent: false, reason: 'no-surface' } }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...BESIDE, surface: 'desktop' })

  expect(await ui.find({ type: 'Client', key: GLASS_KEY })).toBeUndefined()
  await ui.unmount()
})

test('a reminder shows at 08:00; a click resets the count for 30 minutes', async ($, on) => {
  const clock = mock.clock(on, { now: at(8, 0) })
  mock.store(on)

  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('ui.toast', () => ({ value: undefined }))
  on('ui.notify', () => ({ value: { isSent: false, reason: 'no-surface' } }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...BESIDE, surface: 'desktop' })

  expect(await ui.find({ type: 'Client', key: GLASS_KEY })).toBeDefined()

  await ui.post({ kind: 'drink' })
  expect(await ui.find({ type: 'Client', key: GLASS_KEY })).toBeUndefined()

  await clock.advance(29 * 60_000)
  expect(await ui.find({ type: 'Client', key: GLASS_KEY })).toBeUndefined()

  await clock.advance(60_000)
  expect(await ui.find({ type: 'Client', key: GLASS_KEY })).toBeDefined()
  await ui.unmount()
})

test('no reminder after 18:00, however long ago the last drink was', async ($, on) => {
  mock.clock(on, { now: at(18, 5) })
  mock.store(on, { [LAST]: at(12, 0) })

  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('ui.toast', () => ({ value: undefined }))
  on('ui.notify', () => ({ value: { isSent: false, reason: 'no-surface' } }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...BESIDE, surface: 'desktop' })

  expect(await ui.find({ type: 'Client', key: GLASS_KEY })).toBeUndefined()
  await ui.unmount()
})

test('a drink logged in another session clears the row here', async ($, on) => {
  mock.clock(on, { now: at(10, 0) })
  mock.store(on, { [LAST]: at(9, 45) })

  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('ui.toast', () => ({ value: undefined }))
  on('ui.notify', () => ({ value: { isSent: false, reason: 'no-surface' } }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...BESIDE, surface: 'desktop' })

  // Last drink 09:45 means the next is 10:15, so nothing is due at 10:00.
  expect(await ui.find({ type: 'Client', key: GLASS_KEY })).toBeUndefined()
  await ui.unmount()
})
