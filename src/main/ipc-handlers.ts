import { ipcMain, dialog, BrowserWindow } from 'electron'
import { MistralService } from './services/mistral.service'
import { StorageService } from './services/storage.service'
import { FileService } from './services/file.service'

export function registerIpcHandlers(): void {
  const storage = new StorageService()
  const fileService = new FileService()

  // --- API Key Management ---
  ipcMain.handle('settings:get-api-key', async () => {
    return storage.getMaskedApiKey()
  })

  ipcMain.handle('settings:has-api-key', async () => {
    return storage.getApiKey() !== null
  })

  ipcMain.handle('settings:set-api-key', async (_event, apiKey: string) => {
    storage.setApiKey(apiKey)
    return { success: true }
  })

  ipcMain.handle('settings:validate-api-key', async (_event, apiKey: string) => {
    const mistral = new MistralService(apiKey)
    return mistral.validateKey()
  })

  // --- File Selection ---
  ipcMain.handle('file:open-dialog', async () => {
    const window = BrowserWindow.getFocusedWindow()
    if (!window) return null
    const result = await dialog.showOpenDialog(window, {
      title: 'Selectionner un fichier audio',
      filters: [
        {
          name: 'Fichiers audio',
          extensions: ['mp3', 'wav', 'm4a', 'flac', 'ogg', 'webm', 'wma', 'aac'],
        },
      ],
      properties: ['openFile'],
    })
    if (result.canceled || result.filePaths.length === 0) return null
    return fileService.getFileMetadata(result.filePaths[0])
  })

  ipcMain.handle('file:get-metadata', async (_event, filePath: string) => {
    return fileService.getFileMetadata(filePath)
  })

  ipcMain.handle('file:validate', async (_event, filePath: string) => {
    return fileService.validateAudioFile(filePath)
  })

  // --- Transcription Pipeline ---
  ipcMain.handle('transcription:process', async (event, filePath: string, language: string) => {
    const apiKey = storage.getApiKey()
    if (!apiKey) throw { code: 'API_KEY_NOT_CONFIGURED', message: 'Cle API non configuree.' }

    const mistral = new MistralService(apiKey)
    const sender = event.sender

    // Step 1: Transcription with Voxtral
    sender.send('transcription:progress', {
      step: 'transcribing',
      message: 'Transcription audio en cours...',
      percent: 10,
    })

    let rawText: string
    try {
      rawText = await mistral.transcribeAudio(filePath, language)
    } catch (err: any) {
      throw { code: classifyError(err), message: err.message }
    }

    sender.send('transcription:progress', {
      step: 'transcribed',
      message: 'Transcription terminee. Mise en forme...',
      percent: 50,
    })

    // Step 2: LLM Formatting with Mistral Large
    sender.send('transcription:progress', {
      step: 'formatting',
      message: 'Analyse et mise en forme du texte...',
      percent: 60,
    })

    let formattedResult: { html: string; instructions: string[]; dictatedText: string }
    try {
      formattedResult = await mistral.formatTranscription(rawText)
    } catch (err: any) {
      // Graceful degradation: if formatting fails, return raw text
      sender.send('transcription:progress', {
        step: 'complete',
        message: 'Mise en forme echouee. Transcription brute disponible.',
        percent: 100,
      })
      return {
        rawTranscription: rawText,
        formattedHtml: `<div class="dictation-block"><p>${rawText.replace(/\n/g, '</p><p>')}</p></div>`,
        instructions: [],
        dictatedText: rawText,
        metadata: {
          processedAt: new Date().toISOString(),
          model: 'voxtral-mini-latest',
          formattingModel: 'mistral-large-latest (fallback)',
        },
      }
    }

    sender.send('transcription:progress', {
      step: 'complete',
      message: 'Traitement termine.',
      percent: 100,
    })

    return {
      rawTranscription: rawText,
      formattedHtml: formattedResult.html,
      instructions: formattedResult.instructions,
      dictatedText: formattedResult.dictatedText,
      metadata: {
        processedAt: new Date().toISOString(),
        model: 'voxtral-mini-latest',
        formattingModel: 'mistral-large-latest',
      },
    }
  })

  // --- Window Controls ---
  ipcMain.handle('window:minimize', () => {
    BrowserWindow.getFocusedWindow()?.minimize()
  })
  ipcMain.handle('window:maximize', () => {
    const win = BrowserWindow.getFocusedWindow()
    if (win?.isMaximized()) win.unmaximize()
    else win?.maximize()
  })
  ipcMain.handle('window:close', () => {
    BrowserWindow.getFocusedWindow()?.close()
  })

  // --- Export ---
  ipcMain.handle('export:save-html', async (_event, content: string, defaultName: string) => {
    const window = BrowserWindow.getFocusedWindow()
    if (!window) return null
    const result = await dialog.showSaveDialog(window, {
      title: 'Enregistrer le document',
      defaultPath: defaultName,
      filters: [
        { name: 'Document HTML', extensions: ['html'] },
        { name: 'Document texte', extensions: ['txt'] },
      ],
    })
    if (result.canceled || !result.filePath) return null
    const fs = await import('fs/promises')
    await fs.writeFile(result.filePath, content, 'utf-8')
    return result.filePath
  })
}

function classifyError(err: any): string {
  if (err?.statusCode === 401 || err?.status === 401) return 'INVALID_API_KEY'
  if (err?.statusCode === 429 || err?.status === 429) return 'RATE_LIMITED'
  if (err?.statusCode >= 500 || err?.status >= 500) return 'SERVER_ERROR'
  if (err?.code === 'ENOENT') return 'FILE_NOT_FOUND'
  if (err?.code === 'ECONNREFUSED' || err?.code === 'ENOTFOUND') return 'NETWORK_ERROR'
  if (err?.message?.includes('timeout')) return 'TIMEOUT'
  return 'UNKNOWN'
}
