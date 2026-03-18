import { AlertTriangle, RotateCcw, Settings } from 'lucide-react'
import { useSettingsStore } from '../stores/settings.store'

interface ErrorDisplayProps {
  code: string
  message: string
  onRetry?: () => void
  onReset: () => void
}

export function ErrorDisplay({ code, message, onRetry, onReset }: ErrorDisplayProps) {
  const openSettings = useSettingsStore((s) => s.openSettings)
  const isApiKeyError = code === 'API_KEY_NOT_CONFIGURED' || code === 'INVALID_API_KEY'

  return (
    <div className="flex flex-col items-center justify-center flex-1 p-8">
      <div className="w-full max-w-md text-center">
        <div className="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-7 h-7 text-red-500" />
        </div>

        <h3 className="text-base font-medium text-slate-800 mb-2">Erreur</h3>
        <p className="text-sm text-slate-500 mb-6">{message}</p>

        <div className="flex items-center justify-center gap-3">
          {isApiKeyError ? (
            <button
              onClick={openSettings}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              <Settings className="w-4 h-4" />
              Ouvrir les parametres
            </button>
          ) : (
            onRetry && (
              <button
                onClick={onRetry}
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Reessayer
              </button>
            )
          )}
          <button
            onClick={onReset}
            className="px-4 py-2.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Nouveau fichier
          </button>
        </div>
      </div>
    </div>
  )
}
