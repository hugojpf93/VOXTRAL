import { contextBridge, ipcRenderer } from 'electron'

export type FileMetadata = {
  path: string
  name: string
  extension: string
  size: number
  sizeFormatted: string
}

export type TranscriptionProgress = {
  step: 'transcribing' | 'transcribed' | 'formatting' | 'complete'
  message: string
  percent: number
}

export type TranscriptionResult = {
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

const electronAPI = {
  settings: {
    getApiKey: (): Promise<string | null> => ipcRenderer.invoke('settings:get-api-key'),
    hasApiKey: (): Promise<boolean> => ipcRenderer.invoke('settings:has-api-key'),
    setApiKey: (key: string): Promise<{ success: boolean }> =>
      ipcRenderer.invoke('settings:set-api-key', key),
    validateApiKey: (key: string): Promise<{ valid: boolean; error?: string }> =>
      ipcRenderer.invoke('settings:validate-api-key', key),
  },

  file: {
    openDialog: (): Promise<FileMetadata | null> => ipcRenderer.invoke('file:open-dialog'),
    getMetadata: (filePath: string): Promise<FileMetadata> =>
      ipcRenderer.invoke('file:get-metadata', filePath),
    validate: (filePath: string): Promise<{ valid: boolean; error?: string }> =>
      ipcRenderer.invoke('file:validate', filePath),
  },

  transcription: {
    process: (filePath: string, language: string): Promise<TranscriptionResult> =>
      ipcRenderer.invoke('transcription:process', filePath, language),
    onProgress: (callback: (progress: TranscriptionProgress) => void) => {
      const handler = (
        _event: Electron.IpcRendererEvent,
        progress: TranscriptionProgress,
      ) => {
        callback(progress)
      }
      ipcRenderer.on('transcription:progress', handler)
      return () => ipcRenderer.removeListener('transcription:progress', handler)
    },
  },

  window: {
    minimize: (): Promise<void> => ipcRenderer.invoke('window:minimize'),
    maximize: (): Promise<void> => ipcRenderer.invoke('window:maximize'),
    close: (): Promise<void> => ipcRenderer.invoke('window:close'),
  },

  export: {
    saveHtml: (content: string, defaultName: string): Promise<string | null> =>
      ipcRenderer.invoke('export:save-html', content, defaultName),
  },
}

contextBridge.exposeInMainWorld('electronAPI', electronAPI)

export type ElectronAPI = typeof electronAPI
