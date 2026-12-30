import * as React from 'react'
import { z } from 'zod'
import { COMMUNITY_NAMES } from '@/data/communities'
import { cleanName } from '@/lib/names'
import { GOOGLE_SCRIPT_URL } from '@/lib/scriptUrl'

const REQUEST_TIMEOUT_MS = 20_000

const responseSchema = z.object({
  success: z.literal(true),
  communities: z.array(z.string()),
})

function communityKey(text: string): string {
  return cleanName(
    cleanName(text)
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
  )
}

function createDirectory(names: readonly string[]) {
  const nameByKey = new Map<string, string>()

  names.forEach((rawName) => {
    const name = cleanName(rawName)
    const key = communityKey(name)

    if (key && !nameByKey.has(key)) nameByKey.set(key, name)
  })

  const entries = [...nameByKey].sort(([, a], [, b]) =>
    a.localeCompare(b, 'id')
  )

  return {
    isKnown: (text: string): boolean => nameByKey.has(communityKey(text)),

    normalize: (text: string): string =>
      nameByKey.get(communityKey(text)) ?? cleanName(text),

    // Setiap kata boleh cocok di awal kata mana pun, jadi "AIS" menemukan
    // "Komunitas AIS Bandung" tanpa ikut menampilkan nama yang hanya memuat "ais".
    suggest: (text: string): string[] => {
      const query = communityKey(text)

      if (!query) return []

      const words = query.split(' ')

      return entries
        .filter(([key]) => words.every((word) => ` ${key}`.includes(` ${word}`)))
        .sort(
          ([a], [b]) =>
            Number(b.startsWith(query)) - Number(a.startsWith(query))
        )
        .map(([, name]) => name)
    },
  }
}

export type CommunityDirectory = ReturnType<typeof createDirectory>

// Dipakai sampai daftar dari sheet tiba, atau kalau koneksinya gagal.
let directory: CommunityDirectory = createDirectory(COMMUNITY_NAMES)
let pendingRequest: Promise<void> | null = null
const listeners = new Set<() => void>()

export function getCommunityDirectory(): CommunityDirectory {
  return directory
}

async function requestCommunities(): Promise<void> {
  try {
    const response = await fetch(GOOGLE_SCRIPT_URL, {
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
    const { communities } = responseSchema.parse(await response.json())

    if (communities.length === 0) return

    directory = createDirectory(communities)
    listeners.forEach((notify) => notify())
  } catch (error) {
    console.warn('Daftar komunitas dari sheet gagal dimuat.', error)
  }
}

function refreshCommunities() {
  pendingRequest ??= requestCommunities().finally(() => {
    pendingRequest = null
  })
}

function subscribe(notify: () => void) {
  listeners.add(notify)
  return () => {
    listeners.delete(notify)
  }
}

export function useCommunityDirectory(): CommunityDirectory {
  React.useEffect(refreshCommunities, [])

  return React.useSyncExternalStore(subscribe, getCommunityDirectory)
}
