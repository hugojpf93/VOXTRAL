import { AudioLines, Sparkles, Check } from 'lucide-react'
import { cn } from '../lib/utils'
import type { TranscriptionProgress } from '../stores/transcription.store'

interface ProcessingStatusProps {
  progress: TranscriptionProgress | null
  fileName: string
}

export function ProcessingStatus({ progress, fileName }: ProcessingStatusProps) {
  const percent = progress?.percent ?? 0
  const step = progress?.step ?? 'transcribing'

  const isTranscribing = step === 'transcribing'
  const isTranscribed = step === 'transcribed' || step === 'formatting' || step === 'complete'
  const isFormatting = step === 'formatting'
  const isComplete = step === 'complete'

  return (
    <div className="flex flex-col items-center justify-center flex-1 p-8">
      <div className="w-full max-w-md">
        <p className="text-sm text-slate-500 text-center mb-6 truncate">{fileName}</p>

        {/* Progress bar */}
        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mb-8">
          <div
            className="h-full bg-blue-600 rounded-full transition-all duration-700 ease-out"
            style={{ width: `${percent}%` }}
          />
        </div>

        {/* Steps */}
        <div className="space-y-4">
          <StepRow
            icon={<AudioLines className="w-4 h-4" />}
            label="Transcription de l'audio"
            active={isTranscribing}
            done={isTranscribed}
          />
          <StepRow
            icon={<Sparkles className="w-4 h-4" />}
            label="Analyse et mise en forme"
            active={isFormatting}
            done={isComplete}
          />
        </div>

        <p className="text-xs text-slate-400 text-center mt-8">
          {progress?.message || 'Traitement en cours...'}
        </p>
      </div>
    </div>
  )
}

function StepRow({
  icon,
  label,
  active,
  done,
}: {
  icon: React.ReactNode
  label: string
  active: boolean
  done: boolean
}) {
  return (
    <div
      className={cn(
        'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300',
        done && 'bg-emerald-50',
        active && 'bg-blue-50',
        !done && !active && 'bg-slate-50 opacity-50',
      )}
    >
      <div
        className={cn(
          'w-8 h-8 rounded-lg flex items-center justify-center transition-colors',
          done && 'bg-emerald-100 text-emerald-600',
          active && 'bg-blue-100 text-blue-600 animate-pulse',
          !done && !active && 'bg-slate-100 text-slate-400',
        )}
      >
        {done ? <Check className="w-4 h-4" /> : icon}
      </div>
      <span
        className={cn(
          'text-sm font-medium transition-colors',
          done && 'text-emerald-700',
          active && 'text-blue-700',
          !done && !active && 'text-slate-400',
        )}
      >
        {label}
      </span>
    </div>
  )
}
