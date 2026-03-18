import { Settings, Mic } from 'lucide-react'
import { useSettingsStore } from '../stores/settings.store'

export function TitleBar() {
  const openSettings = useSettingsStore((s) => s.openSettings)

  return (
    <div className="title-bar flex items-center justify-between h-10 px-4 bg-white border-b border-slate-100 select-none">
      <div className="flex items-center gap-2 app-drag-region flex-1">
        <div className="flex items-center gap-2 no-drag">
          <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center">
            <Mic className="w-4 h-4 text-white" />
          </div>
          <span className="text-sm font-semibold text-slate-800 tracking-wide">VOXTRAL</span>
        </div>
      </div>
      <button
        onClick={openSettings}
        className="no-drag p-1.5 rounded-md hover:bg-slate-100 transition-colors text-slate-500 hover:text-slate-700"
        title="Parametres"
      >
        <Settings className="w-4 h-4" />
      </button>
    </div>
  )
}
