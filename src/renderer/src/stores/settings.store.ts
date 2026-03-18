import { create } from 'zustand'

interface SettingsState {
  apiKeyConfigured: boolean
  apiKeyMasked: string | null
  language: string
  isSettingsOpen: boolean

  setApiKeyStatus: (configured: boolean, masked?: string) => void
  setLanguage: (lang: string) => void
  openSettings: () => void
  closeSettings: () => void
}

export const useSettingsStore = create<SettingsState>((set) => ({
  apiKeyConfigured: false,
  apiKeyMasked: null,
  language: 'fr',
  isSettingsOpen: false,

  setApiKeyStatus: (configured, masked) =>
    set({ apiKeyConfigured: configured, apiKeyMasked: masked ?? null }),

  setLanguage: (lang) => set({ language: lang }),

  openSettings: () => set({ isSettingsOpen: true }),
  closeSettings: () => set({ isSettingsOpen: false }),
}))
