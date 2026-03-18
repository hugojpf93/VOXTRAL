import { useState, useCallback, DragEvent } from 'react'
import { Upload, FileAudio } from 'lucide-react'
import { cn } from '../lib/utils'
import { SUPPORTED_EXTENSIONS } from '../lib/constants'

interface DropZoneProps {
  onFileDrop: (filePath: string) => void
  onBrowse: () => void
}

export function DropZone({ onFileDrop, onBrowse }: DropZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false)

  const handleDragEnter = useCallback((e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)
  }, [])

  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDragOver(false)

      const files = e.dataTransfer.files
      if (files.length > 0) {
        const file = files[0]
        const filePath = (file as any).path
        if (filePath) {
          onFileDrop(filePath)
        }
      }
    },
    [onFileDrop],
  )

  return (
    <div className="flex flex-col items-center justify-center flex-1 p-8">
      <div
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={cn(
          'w-full max-w-lg rounded-2xl border-2 border-dashed p-12 transition-all duration-200 cursor-pointer',
          'flex flex-col items-center gap-6 text-center',
          isDragOver
            ? 'border-blue-500 bg-blue-50 scale-[1.02]'
            : 'border-slate-200 bg-slate-50/50 hover:border-slate-300 hover:bg-slate-50',
        )}
        onClick={onBrowse}
      >
        <div
          className={cn(
            'w-16 h-16 rounded-2xl flex items-center justify-center transition-colors',
            isDragOver ? 'bg-blue-100' : 'bg-slate-100',
          )}
        >
          {isDragOver ? (
            <FileAudio className="w-8 h-8 text-blue-600" />
          ) : (
            <Upload className="w-8 h-8 text-slate-400" />
          )}
        </div>

        <div>
          <p className="text-base font-medium text-slate-700">
            {isDragOver ? 'Deposez le fichier ici' : 'Glissez-deposez un fichier audio'}
          </p>
          <p className="text-sm text-slate-400 mt-1.5">
            MP3, WAV, M4A, FLAC, OGG, WebM, WMA, AAC
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-300">
          <div className="h-px w-8 bg-slate-200" />
          <span>ou</span>
          <div className="h-px w-8 bg-slate-200" />
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation()
            onBrowse()
          }}
          className="px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm"
        >
          Parcourir les fichiers
        </button>
      </div>

      <p className="text-xs text-slate-300 mt-6">Taille maximale : 1 Go</p>
    </div>
  )
}
