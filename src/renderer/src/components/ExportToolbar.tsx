import { useState } from 'react'
import { Copy, ClipboardList, Download, RotateCcw, Check } from 'lucide-react'
import type { FormattedResult } from '../stores/transcription.store'

interface ExportToolbarProps {
  result: FormattedResult
  onReset: () => void
}

export function ExportToolbar({ result, onReset }: ExportToolbarProps) {
  const [copiedText, setCopiedText] = useState(false)
  const [copiedInstructions, setCopiedInstructions] = useState(false)

  const copyToClipboard = async (text: string, type: 'text' | 'instructions') => {
    await navigator.clipboard.writeText(text)
    if (type === 'text') {
      setCopiedText(true)
      setTimeout(() => setCopiedText(false), 2000)
    } else {
      setCopiedInstructions(true)
      setTimeout(() => setCopiedInstructions(false), 2000)
    }
  }

  const exportHtml = async () => {
    const htmlContent = buildExportHtml(result)
    const date = new Date().toISOString().slice(0, 10)
    await window.electronAPI.export.saveHtml(htmlContent, `transcription-${date}.html`)
  }

  return (
    <div className="flex items-center gap-2 px-6 py-3 border-b border-slate-100 bg-white">
      <ToolbarButton
        icon={copiedText ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
        label={copiedText ? 'Copie !' : 'Copier le texte'}
        onClick={() => copyToClipboard(result.dictatedText, 'text')}
        active={copiedText}
      />
      {result.instructions.length > 0 && (
        <ToolbarButton
          icon={
            copiedInstructions ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <ClipboardList className="w-3.5 h-3.5" />
            )
          }
          label={copiedInstructions ? 'Copie !' : 'Copier les instructions'}
          onClick={() => copyToClipboard(result.instructions.join('\n'), 'instructions')}
          active={copiedInstructions}
        />
      )}
      <ToolbarButton
        icon={<Download className="w-3.5 h-3.5" />}
        label="Exporter HTML"
        onClick={exportHtml}
      />
      <div className="flex-1" />
      <ToolbarButton
        icon={<RotateCcw className="w-3.5 h-3.5" />}
        label="Nouvelle transcription"
        onClick={onReset}
        variant="secondary"
      />
    </div>
  )
}

function ToolbarButton({
  icon,
  label,
  onClick,
  active,
  variant = 'default',
}: {
  icon: React.ReactNode
  label: string
  onClick: () => void
  active?: boolean
  variant?: 'default' | 'secondary'
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
        active
          ? 'bg-emerald-50 text-emerald-600'
          : variant === 'secondary'
            ? 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800'
      }`}
    >
      {icon}
      {label}
    </button>
  )
}

function buildExportHtml(result: FormattedResult): string {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Transcription - ${result.metadata.processedAt.slice(0, 10)}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', system-ui, sans-serif; max-width: 800px; margin: 0 auto; padding: 40px 24px; color: #1e293b; line-height: 1.7; }
    .instruction-block { margin: 16px 0; padding: 12px 16px; background: #fef3c7; border-left: 3px solid #f59e0b; border-radius: 0 8px 8px 0; }
    .instruction-label { font-size: 10px; font-weight: 700; color: #92400e; letter-spacing: 0.05em; text-transform: uppercase; margin-bottom: 4px; }
    .instruction-content { font-size: 14px; color: #78350f; }
    .dictation-block { margin: 16px 0; }
    .dictation-block p { margin: 8px 0; font-size: 15px; }
    h3 { margin-top: 20px; font-size: 13px; color: #64748b; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; }
    pre { white-space: pre-wrap; font-size: 12px; color: #64748b; background: #f8fafc; padding: 16px; border-radius: 8px; margin-top: 8px; }
  </style>
</head>
<body>
  ${result.formattedHtml}
  <hr style="margin: 32px 0; border: none; border-top: 1px solid #e2e8f0;">
  <h3>Transcription brute</h3>
  <pre>${result.rawTranscription}</pre>
  <p style="margin-top: 24px; font-size: 11px; color: #94a3b8;">
    Genere par VOXTRAL le ${new Date(result.metadata.processedAt).toLocaleDateString('fr-FR')}
    | Modeles: ${result.metadata.model} + ${result.metadata.formattingModel}
  </p>
</body>
</html>`
}
