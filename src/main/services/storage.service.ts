import Store from 'electron-store'
import { safeStorage } from 'electron'

interface StorageSchema {
  apiKeyEncrypted: string | null
  language: string
}

export class StorageService {
  private store: Store<StorageSchema>

  constructor() {
    this.store = new Store<StorageSchema>({
      name: 'voxtral-config',
      defaults: {
        apiKeyEncrypted: null,
        language: 'fr',
      },
    })
  }

  setApiKey(apiKey: string): void {
    if (safeStorage.isEncryptionAvailable()) {
      const encrypted = safeStorage.encryptString(apiKey)
      this.store.set('apiKeyEncrypted', encrypted.toString('base64'))
    } else {
      this.store.set('apiKeyEncrypted', Buffer.from(apiKey).toString('base64'))
    }
  }

  getApiKey(): string | null {
    const encrypted = this.store.get('apiKeyEncrypted')
    if (!encrypted) return null

    try {
      const buffer = Buffer.from(encrypted, 'base64')
      if (safeStorage.isEncryptionAvailable()) {
        return safeStorage.decryptString(buffer)
      }
      return buffer.toString('utf-8')
    } catch {
      return null
    }
  }

  getMaskedApiKey(): string | null {
    const key = this.getApiKey()
    if (!key) return null
    if (key.length <= 8) return '****'
    return `${key.slice(0, 4)}****${key.slice(-4)}`
  }

  getLanguage(): string {
    return this.store.get('language')
  }

  setLanguage(lang: string): void {
    this.store.set('language', lang)
  }
}
