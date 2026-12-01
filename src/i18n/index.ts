import { ref, watchEffect } from 'vue'

export const DEFAULT_LOCALE = 'en-US'
const STORAGE_KEY = 'language'

type Messages = Record<string, unknown>

const files = import.meta.glob('../locales/*.json', { eager: true, import: 'default' }) as Record<
  string,
  Messages
>

export interface LanguageOption {
  code: string
  name: string
}

const locales: Record<string, Messages & { _name: string }> = {}
for (const [path, messages] of Object.entries(files)) {
  const code = path.split('/').pop()?.replace(/\.json$/, '') ?? ''
  if (!/^[a-z]{2,3}-[A-Z]{2}$/.test(code)) continue
  const frontend = messages.Frontend as { meta?: { languageName?: string } } | undefined
  locales[code] = { ...messages, _name: frontend?.meta?.languageName ?? code }
}

export const languages: LanguageOption[] = Object.entries(locales)
  .map(([code, m]) => ({ code, name: m._name }))
  .sort((a, b) => a.name.localeCompare(b.name))

function detectLocale(): string {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved && locales[saved]) return saved
  for (const lang of navigator.languages ?? [navigator.language]) {
    if (locales[lang]) return lang
    const base = lang.split('-')[0]
    const match = Object.keys(locales).find((code) => code.split('-')[0] === base)
    if (match) return match
  }
  return DEFAULT_LOCALE
}

export const locale = ref(detectLocale())

watchEffect(() => {
  document.documentElement.lang = locale.value
})

function lookup(messages: Messages | undefined, key: string): string | undefined {
  let node: unknown = messages?.Frontend
  for (const part of key.split('.')) {
    if (node && typeof node === 'object') node = (node as Record<string, unknown>)[part]
    else return undefined
  }
  return typeof node === 'string' ? node : undefined
}

export function t(key: string, params?: Record<string, string | number>): string {
  const text =
    lookup(locales[locale.value], key) ?? lookup(locales[DEFAULT_LOCALE], key) ?? key
  if (!params) return text
  return text.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  )
}

export function setLocale(code: string) {
  if (!locales[code]) return
  locale.value = code
  localStorage.setItem(STORAGE_KEY, code)
}

window.addEventListener('storage', (event) => {
  if (event.key === STORAGE_KEY && event.newValue && locales[event.newValue]) {
    locale.value = event.newValue
  }
})
