import Account from '#models/account'

const maxUsernameLength = 128
const minLevel = 0
const maxLevel = 6
const maxFollower = 4_294_967_295

export type AccountProfileInput = {
  username?: string
  level?: unknown
  follower?: unknown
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

function normalizeAccountFollower(value: unknown) {
  if (typeof value !== 'string' && typeof value !== 'number') return undefined
  const text = typeof value === 'number' ? String(value) : value.trim()
  if (!/^\d+$/.test(text)) return undefined
  const follower = Number(text)
  if (!Number.isSafeInteger(follower) || follower > maxFollower) return undefined
  return follower
}

export async function updateAccountProfile(uid: string, input: AccountProfileInput) {
  const username = normalizeUsername(input.username)
  const level = normalizeAccountLevel(input.level)
  const follower = normalizeAccountFollower(input.follower)
  if (username === undefined && level === undefined && follower === undefined) return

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
  if (follower !== undefined && account.follower !== follower) {
    account.follower = follower
    changed = true
  }
  if (changed) await account.save()
}
