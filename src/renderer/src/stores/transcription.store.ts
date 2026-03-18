import { create } from 'zustand'

export type AppPhase = 'idle' | 'file_selected' | 'processing' | 'complete' | 'error'
export type ProcessingStep = 'transcribing' | 'transcribed' | 'formatting' | 'complete'

export interface FileInfo {
  path: string
  name: string
  size: number
  extension: string
  sizeFormatted: string
}

export interface TranscriptionProgress {
  step: ProcessingStep
  message: string
  percent: number
}

export interface FormattedResult {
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

interface TranscriptionState {
  phase: AppPhase
  selectedFile: FileInfo | null
  progress: TranscriptionProgress | null
  result: FormattedResult | null
  error: { code: string; message: string } | null

  setFile: (file: FileInfo) => void
  clearFile: () => void
  startProcessing: () => void
  updateProgress: (progress: TranscriptionProgress) => void
  setResult: (result: FormattedResult) => void
  setError: (code: string, message: string) => void
  reset: () => void
}

const initialState = {
  phase: 'idle' as AppPhase,
  selectedFile: null,
  progress: null,
  result: null,
  error: null,
}

export const useTranscriptionStore = create<TranscriptionState>((set) => ({
  ...initialState,

  setFile: (file) => set({ phase: 'file_selected', selectedFile: file, error: null }),

  clearFile: () => set({ phase: 'idle', selectedFile: null, error: null }),

  startProcessing: () =>
    set({
      phase: 'processing',
      progress: { step: 'transcribing', message: 'Demarrage...', percent: 0 },
      result: null,
      error: null,
    }),

  updateProgress: (progress) => set({ progress }),

  setResult: (result) => set({ phase: 'complete', result, progress: null }),

  setError: (code, message) => set({ phase: 'error', error: { code, message }, progress: null }),

  reset: () => set(initialState),
}))
