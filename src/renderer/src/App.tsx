import { useEffect } from 'react'
import { TitleBar } from './components/TitleBar'
import { DropZone } from './components/DropZone'
import { FileInfo } from './components/FileInfo'
import { ProcessingStatus } from './components/ProcessingStatus'
import { ResultPanel } from './components/ResultPanel'
import { ErrorDisplay } from './components/ErrorDisplay'
import { SettingsDialog } from './components/SettingsDialog'
import { useTranscriptionStore } from './stores/transcription.store'
import { useSettingsStore } from './stores/settings.store'
import { useTranscription } from './hooks/useTranscription'

export default function App() {
  const { phase, selectedFile, progress, result, error, clearFile, reset } =
    useTranscriptionStore()
  const { openSettings, setApiKeyStatus } = useSettingsStore()
  const { selectFile, handleFileDrop, startProcessing } = useTranscription()

  // Check API key on startup
  useEffect(() => {
    window.electronAPI.settings.hasApiKey().then((has) => {
      if (has) {
        window.electronAPI.settings.getApiKey().then((masked) => {
          setApiKeyStatus(true, masked ?? undefined)
        })
      } else {
        openSettings()
      }
    })
  }, [])

  return (
    <div className="flex flex-col h-screen bg-white">
      <TitleBar />
      <SettingsDialog />

      <main className="flex flex-col flex-1 overflow-hidden">
        {phase === 'idle' && <DropZone onFileDrop={handleFileDrop} onBrowse={selectFile} />}

        {phase === 'file_selected' && selectedFile && (
          <FileInfo file={selectedFile} onProcess={startProcessing} onClear={clearFile} />
        )}

        {phase === 'processing' && selectedFile && (
          <ProcessingStatus progress={progress} fileName={selectedFile.name} />
        )}

        {phase === 'complete' && result && <ResultPanel result={result} onReset={reset} />}

        {phase === 'error' && error && (
          <ErrorDisplay
            code={error.code}
            message={error.message}
            onRetry={selectedFile ? startProcessing : undefined}
            onReset={reset}
          />
        )}
      </main>
    </div>
  )
}
