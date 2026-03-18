import { FileAudio, X, Play } from 'lucide-react'
import type { FileInfo as FileInfoType } from '../stores/transcription.store'

interface FileInfoProps {
  file: FileInfoType
  onProcess: () => void
  onClear: () => void
}

export function FileInfo({ file, onProcess, onClear }: FileInfoProps) {
  return (
    <div className="flex flex-col items-center justify-center flex-1 p-8">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
            <FileAudio className="w-6 h-6 text-blue-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-800 truncate">{file.name}</p>
            <p className="text-xs text-slate-400 mt-0.5">
              {file.sizeFormatted} &middot; {file.extension.replace('.', '').toUpperCase()}
            </p>
          </div>
          <button
            onClick={onClear}
            className="p-1 rounded-md hover:bg-slate-100 transition-colors text-slate-400 hover:text-slate-600"
            title="Supprimer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-6 flex gap-3">
          <button
            onClick={onProcess}
            className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm"
          >
            <Play className="w-4 h-4" />
            Transcrire
          </button>
        </div>
      </div>
    </div>
  )
}
