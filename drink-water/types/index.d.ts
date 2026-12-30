// The drink-water mod's state. `isDue` is true while a reminder is up; the row above the prompt draws from it.
export type DrinkWaterState = { isDue: boolean }

declare module 'claude-code' {
  interface PluginState {
    'drink-water': { isDue: boolean }
  }
}
