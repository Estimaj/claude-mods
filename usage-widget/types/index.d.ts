export type UsageWindow = { kind: string; percentUsed: number; resetsAt?: string }

// The last spend reading from the app's usage tool; `at` is when it was read (ms).
export type LiveUsage = { percentUsed: number; spent?: number; limit?: number; at: number }

// When the widget last asked the tool, how many asks failed in a row, and whether one is in flight.
export type PullState = { askedAt: number; fails: number; isFlying: boolean }

declare module 'claude-code' {
  interface PluginState {
    'usage-widget': {
      windows: Shaped<UsageWindow[]>
      live: LiveUsage | null
      pull: PullState
    }
  }
}
