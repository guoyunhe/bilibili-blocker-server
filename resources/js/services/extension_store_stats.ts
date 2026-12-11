export type ExtensionStoreStats = {
  chrome: number | null
  firefox: number | null
  edge: number | null
}

type ApiEnvelope<T> = {
  data: T
}

type ApiErrorBody = {
  message?: string
  errors?: Array<{ message?: string }>
}

export async function getExtensionStoreStats() {
  const response = await fetch('/api/stats/extensions', {
    headers: { Accept: 'application/json' },
  })
  const body = (await response.json()) as ApiEnvelope<ExtensionStoreStats> | ApiErrorBody

  if (!response.ok) {
    const errorBody = body as ApiErrorBody
    throw new Error(errorBody.message ?? errorBody.errors?.[0]?.message ?? '获取插件用户数失败')
  }

  return (body as ApiEnvelope<ExtensionStoreStats>).data
}

export type CommunityStats = {
  contributors: number
  markedAccounts: number
  votes: number
}

async function getCount(path: string, fallbackMessage: string) {
  const response = await fetch(`/api/stats/${path}`, {
    headers: { Accept: 'application/json' },
  })
  const body = (await response.json()) as ApiEnvelope<{ count: number }> | ApiErrorBody

  if (!response.ok) {
    const errorBody = body as ApiErrorBody
    throw new Error(errorBody.message ?? errorBody.errors?.[0]?.message ?? fallbackMessage)
  }

  const count = (body as ApiEnvelope<{ count: number }>).data.count
  if (!Number.isSafeInteger(count) || count < 0) {
    throw new Error(`Invalid response from /api/stats/${path}`)
  }

  return count
}

export async function getCommunityStats(): Promise<CommunityStats> {
  const [contributors, markedAccounts, votes] = await Promise.all([
    getCount('contributors', '获取贡献用户数失败'),
    getCount('marked-accounts', '获取标记账号数失败'),
    getCount('votes', '获取贡献投票数失败'),
  ])

  return { contributors, markedAccounts, votes }
}

export type LeaderboardUser = {
  id: number
  name: string
  voteCount: number
}

function isLeaderboardUser(value: unknown): value is LeaderboardUser {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    typeof value.id === 'number' &&
    'name' in value &&
    typeof value.name === 'string' &&
    'voteCount' in value &&
    typeof value.voteCount === 'number' &&
    Number.isSafeInteger(value.voteCount) &&
    value.voteCount >= 0
  )
}

export async function getLeaderboard(): Promise<LeaderboardUser[]> {
  const response = await fetch('/api/stats/leaderboard', {
    headers: { Accept: 'application/json' },
  })
  const body = (await response.json()) as ApiEnvelope<{ users: LeaderboardUser[] }> | ApiErrorBody

  if (!response.ok) {
    const errorBody = body as ApiErrorBody
    throw new Error(errorBody.message ?? errorBody.errors?.[0]?.message ?? '获取贡献排行榜失败')
  }

  const users = (body as ApiEnvelope<{ users: LeaderboardUser[] }>).data?.users
  if (!Array.isArray(users) || !users.every(isLeaderboardUser)) {
    throw new Error('贡献排行榜接口返回了无效数据')
  }

  return users
}
