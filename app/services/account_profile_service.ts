import Account from '#models/account'

const maxUsernameLength = 128
const minLevel = 0
const maxLevel = 6
const bilibiliUserInfoUrl = 'https://uapis.cn/api/v1/social/bilibili/userinfo'

export type AccountProfileInput = {
  username?: string
  level?: unknown
}

function normalizeUsername(username: string | undefined) {
  const normalized = username?.trim().slice(0, maxUsernameLength)
  return normalized || undefined
}

export function normalizeAccountLevel(value: unknown) {
  if (typeof value !== 'string' && typeof value !== 'number') return undefined
  const text = typeof value === 'number' ? String(value) : value.trim()
  if (!/^\d+$/.test(text)) return undefined
  const level = Number(text)
  if (level < minLevel || level > maxLevel) return undefined
  return level
}

export async function updateAccountProfile(uid: string, input: AccountProfileInput) {
  const username = normalizeUsername(input.username)
  const level = normalizeAccountLevel(input.level)
  if (username === undefined && level === undefined) return

  const account = await Account.firstOrNew({ uid })
  let changed = false
  if (username !== undefined && account.username !== username) {
    account.username = username
    changed = true
  }
  if (level !== undefined && account.level !== level) {
    account.level = level
    changed = true
  }
  if (changed) await account.save()
}

export async function syncAccountProfile(uid: string) {
  const url = new URL(bilibiliUserInfoUrl)
  url.searchParams.set('uid', uid)

  const response = await fetch(url, {
    headers: { accept: 'application/json' },
    signal: AbortSignal.timeout(10_000),
  })
  if (!response.ok) {
    throw new Error(`Bilibili user info API returned HTTP ${response.status} for UID ${uid}`)
  }

  const body = (await response.json()) as { name?: unknown; level?: unknown }
  const username = typeof body.name === 'string' ? body.name : undefined
  const level = normalizeAccountLevel(body.level)
  if (username === undefined && level === undefined) {
    throw new Error(`Bilibili user info API returned invalid data for UID ${uid}`)
  }

  await updateAccountProfile(uid, { username, level })
}
