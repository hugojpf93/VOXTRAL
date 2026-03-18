import { useEffect } from 'react'
import { X } from 'lucide-react'
import { useSettingsStore } from '../stores/settings.store'
import { ApiKeyForm } from './ApiKeyForm'
import { LANGUAGES } from '../lib/constants'

export function SettingsDialog() {
  const { isSettingsOpen, closeSettings, language, setLanguage } = useSettingsStore()

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSettings()
    }
    if (isSettingsOpen) {
      document.addEventListener('keydown', handleEscape)
      return () => document.removeEventListener('keydown', handleEscape)
    }
  }, [isSettingsOpen, closeSettings])

  if (!isSettingsOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={closeSettings} />

      {/* Panel */}
      <div className="relative w-full max-w-md bg-white shadow-2xl border-l border-slate-200 animate-slide-in">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="text-base font-semibold text-slate-800">Parametres</h2>
          <button
            onClick={closeSettings}
            className="p-1.5 rounded-md hover:bg-slate-100 transition-colors text-slate-400"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-6 space-y-8 overflow-y-auto max-h-[calc(100vh-60px)]">
          {/* API Key */}
          <section>
            <h3 className="text-sm font-medium text-slate-700 mb-3">Cle API Mistral</h3>
            <p className="text-xs text-slate-400 mb-4">
              Obtenez votre cle sur{' '}
              <span className="text-blue-500">console.mistral.ai</span>
            </p>
            <ApiKeyForm />
          </section>

          {/* Language */}
          <section>
            <h3 className="text-sm font-medium text-slate-700 mb-3">Langue de transcription</h3>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.value} value={lang.value}>
                  {lang.label}
                </option>
              ))}
            </select>
          </section>
        </div>
      </div>
    </div>
  )
}
