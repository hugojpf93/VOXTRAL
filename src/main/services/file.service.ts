import { stat } from 'fs/promises'
import { basename, extname } from 'path'

const SUPPORTED_EXTENSIONS = ['.mp3', '.wav', '.m4a', '.flac', '.ogg', '.webm', '.wma', '.aac']
const MAX_FILE_SIZE = 1024 * 1024 * 1024 // 1 GB

export interface FileMetadata {
  path: string
  name: string
  extension: string
  size: number
  sizeFormatted: string
}

export class FileService {
  async getFileMetadata(filePath: string): Promise<FileMetadata> {
    const stats = await stat(filePath)
    const name = basename(filePath)
    const extension = extname(filePath).toLowerCase()

    return {
      path: filePath,
      name,
      extension,
      size: stats.size,
      sizeFormatted: this.formatSize(stats.size),
    }
  }

  async validateAudioFile(filePath: string): Promise<{ valid: boolean; error?: string }> {
    try {
      const ext = extname(filePath).toLowerCase()

      if (!SUPPORTED_EXTENSIONS.includes(ext)) {
        return {
          valid: false,
          error: `Format non supporte: ${ext}. Formats acceptes: ${SUPPORTED_EXTENSIONS.join(', ')}`,
        }
      }

      const stats = await stat(filePath)

      if (stats.size === 0) {
        return { valid: false, error: 'Le fichier est vide.' }
      }

      if (stats.size > MAX_FILE_SIZE) {
        return {
          valid: false,
          error: `Le fichier depasse la taille maximale de 1 Go (${this.formatSize(stats.size)}).`,
        }
      }

      return { valid: true }
    } catch (err: any) {
      return {
        valid: false,
        error: `Impossible de lire le fichier: ${err.message}`,
      }
    }
  }

  private formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} o`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} Go`
  }
}
