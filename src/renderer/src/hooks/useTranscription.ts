import { useCallback, useEffect, useRef } from 'react'
import { useTranscriptionStore } from '../stores/transcription.store'
import { useSettingsStore } from '../stores/settings.store'
import { SUPPORTED_EXTENSIONS } from '../lib/constants'
import { ERROR_MESSAGES } from '../lib/constants'

export function useTranscription() {
  const store = useTranscriptionStore()
  const settings = useSettingsStore()
  const cleanupRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    cleanupRef.current = window.electronAPI.transcription.onProgress((progress) => {
      store.updateProgress(progress)
    })
    return () => cleanupRef.current?.()
  }, [])

  const selectFile = useCallback(async () => {
    const file = await window.electronAPI.file.openDialog()
    if (file) {
      store.setFile(file)
    }
  }, [])

  const handleFileDrop = useCallback(async (filePath: string) => {
    const ext = '.' + filePath.split('.').pop()?.toLowerCase()
    if (!SUPPORTED_EXTENSIONS.includes(ext)) {
      store.setError('UNSUPPORTED_FORMAT', ERROR_MESSAGES['UNKNOWN'])
      return
    }

    const validation = await window.electronAPI.file.validate(filePath)
    if (!validation.valid) {
      store.setError('INVALID_FILE', validation.error ?? 'Fichier invalide.')
      return
    }

    const metadata = await window.electronAPI.file.getMetadata(filePath)
    store.setFile(metadata)
  }, [])

  const startProcessing = useCallback(async () => {
    if (!store.selectedFile) return
    if (!settings.apiKeyConfigured) {
      settings.openSettings()
      return
    }

    store.startProcessing()

    try {
      const result = await window.electronAPI.transcription.process(
        store.selectedFile.path,
        settings.language,
      )
      store.setResult(result)
    } catch (err: any) {
      const code = err?.code || 'UNKNOWN'
      const message = ERROR_MESSAGES[code] || err?.message || ERROR_MESSAGES['UNKNOWN']
      store.setError(code, message)
    }
  }, [store.selectedFile, settings.apiKeyConfigured, settings.language])

  return { selectFile, handleFileDrop, startProcessing }
}
