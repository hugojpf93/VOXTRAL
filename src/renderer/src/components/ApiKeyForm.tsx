import { useState, useEffect } from 'react'
import { Eye, EyeOff, Check, AlertCircle, Loader2 } from 'lucide-react'
import { useSettingsStore } from '../stores/settings.store'

export function ApiKeyForm() {
  const { apiKeyConfigured, apiKeyMasked, setApiKeyStatus } = useSettingsStore()
  const [key, setKey] = useState('')
  const [showKey, setShowKey] = useState(false)
  const [status, setStatus] = useState<'idle' | 'validating' | 'valid' | 'invalid'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    window.electronAPI.settings.hasApiKey().then((has) => {
      if (has) {
        window.electronAPI.settings.getApiKey().then((masked) => {
          setApiKeyStatus(true, masked ?? undefined)
        })
      }
    })
  }, [])

  const handleSave = async () => {
    if (!key.trim()) return

    setStatus('validating')
    setErrorMsg('')

    const result = await window.electronAPI.settings.validateApiKey(key.trim())

    if (result.valid) {
      await window.electronAPI.settings.setApiKey(key.trim())
      const masked = await window.electronAPI.settings.getApiKey()
      setApiKeyStatus(true, masked ?? undefined)
      setStatus('valid')
      setKey('')
    } else {
      setStatus('invalid')
      setErrorMsg(result.error || 'Cle invalide')
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSave()
  }

  return (
    <div className="space-y-3">
      {apiKeyConfigured && status !== 'invalid' && (
        <div className="flex items-center gap-2 px-3 py-2 bg-emerald-50 rounded-lg">
          <Check className="w-3.5 h-3.5 text-emerald-600" />
          <span className="text-xs text-emerald-700">Cle configuree: {apiKeyMasked}</span>
        </div>
      )}

      <div className="relative">
        <input
          type={showKey ? 'text' : 'password'}
          value={key}
          onChange={(e) => {
            setKey(e.target.value)
            if (status === 'invalid') setStatus('idle')
          }}
          onKeyDown={handleKeyDown}
          placeholder={apiKeyConfigured ? 'Modifier la cle...' : 'Collez votre cle API ici...'}
          className="w-full px-3 py-2.5 pr-10 rounded-lg border border-slate-200 text-sm text-slate-700 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <button
          onClick={() => setShowKey(!showKey)}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          type="button"
        >
          {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>

      {status === 'invalid' && (
        <div className="flex items-center gap-2 text-xs text-red-600">
          <AlertCircle className="w-3.5 h-3.5" />
          {errorMsg}
        </div>
      )}

      <button
        onClick={handleSave}
        disabled={!key.trim() || status === 'validating'}
        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {status === 'validating' ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Validation...
          </>
        ) : (
          'Valider et enregistrer'
        )}
      </button>
    </div>
  )
}
