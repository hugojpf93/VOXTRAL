import { useState } from 'react'
import DOMPurify from 'dompurify'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { ExportToolbar } from './ExportToolbar'
import { cn } from '../lib/utils'
import type { FormattedResult } from '../stores/transcription.store'

interface ResultPanelProps {
  result: FormattedResult
  onReset: () => void
}

export function ResultPanel({ result, onReset }: ResultPanelProps) {
  const [showRaw, setShowRaw] = useState(false)

  const sanitizedHtml = DOMPurify.sanitize(result.formattedHtml, {
    ALLOWED_TAGS: [
      'div',
      'p',
      'br',
      'strong',
      'em',
      'u',
      'h1',
      'h2',
      'h3',
      'h4',
      'span',
      'ul',
      'ol',
      'li',
    ],
    ALLOWED_ATTR: ['class'],
  })

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <ExportToolbar result={result} onReset={onReset} />

      {/* Main content */}
      <div className="flex-1 overflow-y-auto px-6 py-6">
        <div className="max-w-3xl mx-auto">
          {/* Formatted output */}
          <div
            className="voxtral-result prose prose-slate max-w-none"
            dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
          />

          {/* Raw transcript toggle */}
          <div className="mt-8 border-t border-slate-100 pt-4">
            <button
              onClick={() => setShowRaw(!showRaw)}
              className="flex items-center gap-2 text-xs text-slate-400 hover:text-slate-600 transition-colors"
            >
              {showRaw ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
              Transcription brute
            </button>
            {showRaw && (
              <pre className="mt-3 p-4 bg-slate-50 rounded-xl text-xs text-slate-600 font-mono whitespace-pre-wrap leading-relaxed overflow-auto max-h-64">
                {result.rawTranscription}
              </pre>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
