/// <reference types="vite/client" />

interface FileMetadata {
  path: string
  name: string
  extension: string
  size: number
  sizeFormatted: string
}

interface TranscriptionProgress {
  step: 'transcribing' | 'transcribed' | 'formatting' | 'complete'
  message: string
  percent: number
}

interface TranscriptionResult {
  rawTranscription: string
  formattedHtml: string
  instructions: string[]
  dictatedText: string
  metadata: {
    processedAt: string
    model: string
    formattingModel: string
  }
}

interface ElectronAPI {
  settings: {
    getApiKey: () => Promise<string | null>
    hasApiKey: () => Promise<boolean>
    setApiKey: (key: string) => Promise<{ success: boolean }>
    validateApiKey: (key: string) => Promise<{ valid: boolean; error?: string }>
  }
  file: {
    openDialog: () => Promise<FileMetadata | null>
    getMetadata: (filePath: string) => Promise<FileMetadata>
    validate: (filePath: string) => Promise<{ valid: boolean; error?: string }>
  }
  transcription: {
    process: (filePath: string, language: string) => Promise<TranscriptionResult>
    onProgress: (callback: (progress: TranscriptionProgress) => void) => () => void
  }
  window: {
    minimize: () => Promise<void>
    maximize: () => Promise<void>
    close: () => Promise<void>
  }
  export: {
    saveHtml: (content: string, defaultName: string) => Promise<string | null>
  }
}

interface Window {
  electronAPI: ElectronAPI
}
