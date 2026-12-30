import { PIC_OPTIONS } from '@/data/pic'

// Teks yang ditempel dari WhatsApp sering membawa karakter tak terlihat ini,
// dan trim() tidak menghapusnya.
const INVISIBLE_CHARS = /\u200B|\u200C|\u200D|\u2060|\uFEFF/g

export function cleanName(text: string): string {
  return (text || '')
    .replace(INVISIBLE_CHARS, '')
    .replace(/\s+/g, ' ')
    .trim()
}

// Label tim, pemisah (&, +, -, dan), dan urutan nama tidak membedakan pasangan.
function picKey(text: string): string {
  return cleanName(text)
    .toLowerCase()
    .replace(/\([^)]*\)?/g, ' ')
    .replace(/\boffice (atas|bawah)\b/g, ' ')
    .split(/[&+,/-]|\sdan\s/)
    .map((name) => cleanName(name))
    .filter(Boolean)
    .sort()
    .join('|')
}

const PIC_BY_KEY = new Map(PIC_OPTIONS.map((name) => [picKey(name), name]))

export function normalizePic(text: string): string {
  return PIC_BY_KEY.get(picKey(text)) ?? cleanName(text)
}
