import { Mistral } from '@mistralai/mistralai'
import { readFile } from 'fs/promises'
import { basename } from 'path'
import { FORMATTING_SYSTEM_PROMPT } from '../prompts/formatting-prompt'

export class MistralService {
  private client: Mistral

  constructor(apiKey: string) {
    this.client = new Mistral({ apiKey })
  }

  async validateKey(): Promise<{ valid: boolean; error?: string }> {
    try {
      await this.client.models.list()
      return { valid: true }
    } catch (err: any) {
      if (err?.statusCode === 401 || err?.status === 401) {
        return { valid: false, error: 'Cle API invalide.' }
      }
      return { valid: false, error: `Erreur de connexion: ${err.message}` }
    }
  }

  async transcribeAudio(filePath: string, language = 'fr'): Promise<string> {
    const fileBuffer = await readFile(filePath)
    const fileName = basename(filePath)

    const file = new File([fileBuffer], fileName, {
      type: this.getMimeType(fileName),
    })

    const response = await this.client.audio.transcriptions.complete({
      model: 'voxtral-mini-latest',
      file: file,
      language: language,
    })

    if (!response.text || response.text.trim().length === 0) {
      throw new Error('EMPTY_TRANSCRIPTION')
    }

    return response.text
  }

  async formatTranscription(rawText: string): Promise<{
    html: string
    instructions: string[]
    dictatedText: string
  }> {
    const response = await this.client.chat.complete({
      model: 'mistral-large-latest',
      messages: [
        { role: 'system', content: FORMATTING_SYSTEM_PROMPT },
        { role: 'user', content: rawText },
      ],
      temperature: 0.1,
    })

    const content = response.choices?.[0]?.message?.content
    if (!content || typeof content !== 'string') {
      throw new Error('LLM_EMPTY_RESPONSE')
    }

    return this.parseFormattedResponse(content)
  }

  private parseFormattedResponse(content: string): {
    html: string
    instructions: string[]
    dictatedText: string
  } {
    try {
      const cleaned = content
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim()
      const parsed = JSON.parse(cleaned)
      if (parsed.html && Array.isArray(parsed.instructions)) {
        return {
          html: parsed.html,
          instructions: parsed.instructions,
          dictatedText: parsed.dictatedText || '',
        }
      }
    } catch {
      // Fallback: treat the entire content as HTML
    }

    return {
      html: content,
      instructions: [],
      dictatedText: content,
    }
  }

  private getMimeType(fileName: string): string {
    const ext = fileName.split('.').pop()?.toLowerCase()
    const mimeMap: Record<string, string> = {
      mp3: 'audio/mpeg',
      wav: 'audio/wav',
      m4a: 'audio/mp4',
      flac: 'audio/flac',
      ogg: 'audio/ogg',
      webm: 'audio/webm',
      wma: 'audio/x-ms-wma',
      aac: 'audio/aac',
    }
    return mimeMap[ext ?? ''] || 'application/octet-stream'
  }
}
