export const SUPPORTED_EXTENSIONS = ['.mp3', '.wav', '.m4a', '.flac', '.ogg', '.webm', '.wma', '.aac']

export const SUPPORTED_MIME_TYPES = [
  'audio/mpeg',
  'audio/wav',
  'audio/mp4',
  'audio/flac',
  'audio/ogg',
  'audio/webm',
  'audio/x-ms-wma',
  'audio/aac',
]

export const MAX_FILE_SIZE = 1024 * 1024 * 1024 // 1 GB

export const LANGUAGES = [
  { value: 'fr', label: 'Francais' },
  { value: 'en', label: 'Anglais' },
  { value: 'de', label: 'Allemand' },
  { value: 'es', label: 'Espagnol' },
  { value: 'it', label: 'Italien' },
  { value: 'pt', label: 'Portugais' },
  { value: 'nl', label: 'Neerlandais' },
] as const

export const ERROR_MESSAGES: Record<string, string> = {
  API_KEY_NOT_CONFIGURED: 'Veuillez configurer votre cle API Mistral dans les parametres.',
  INVALID_API_KEY: 'Cle API invalide. Verifiez votre cle dans les parametres Mistral.',
  RATE_LIMITED: 'Trop de requetes. Veuillez patienter quelques instants avant de reessayer.',
  NETWORK_ERROR: 'Impossible de contacter le serveur Mistral. Verifiez votre connexion internet.',
  SERVER_ERROR: 'Le serveur Mistral rencontre un probleme temporaire. Reessayez dans quelques minutes.',
  FILE_NOT_FOUND: 'Le fichier audio est introuvable. Il a peut-etre ete deplace ou supprime.',
  EMPTY_TRANSCRIPTION: "Aucune parole detectee dans l'audio. Verifiez que le fichier contient bien une dictee.",
  LLM_EMPTY_RESPONSE: "Erreur lors de la mise en forme. Le texte brut est disponible ci-dessous.",
  TIMEOUT: 'Le traitement a pris trop de temps. Essayez avec un fichier plus court.',
  UNKNOWN: 'Une erreur inattendue est survenue. Veuillez reessayer.',
}
