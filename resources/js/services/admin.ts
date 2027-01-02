import { getAuthToken } from './auth.js'

export type AdminUser = {
  id: number
  name: string
  email: string
  role: string
  emailVerifiedAt: string | null
  voteCount: number
  ratingCount: number
  createdAt: string
}

export type AdminFlagGroup = {
  id: number
  code: string
  name: string
  order: number
}

export type AdminFlag = {
  id: number
  code: string
  name: string
  description: string
  group: AdminFlagGroup | null
  recommended: boolean
}

export type AdminFlagInput = Omit<AdminFlag, 'id' | 'group'> & {
  groupId: number | null
}

export type RecentVote = {
  id: number
  userId: number
  userName: string
  userEmail: string
  uid: string
  username: string | null
  level: number | null
  follower: number | null
  flagCode: string
  flagName: string
  vote: number
  createdAt: string
  updatedAt: string
}

export type RecentRating = {
  id: number
  userId: number
  userName: string
  userEmail: string
  uid: string
  username: string | null
  level: number | null
  follower: number | null
  rating: number
  createdAt: string
  updatedAt: string
}

export type UserPagination = {
  total: number
  perPage: number
  currentPage: number
  lastPage: number
}

type ApiEnvelope<T> = {
  data: T
}

type ApiErrorBody = {
  message?: string
  errors?: Array<{ message?: string }>
}

function authorizationHeader(): Record<string, string> {
  const token = getAuthToken()
  return token ? { Authorization: 'Bearer ' + token } : {}
}

async function readResponse<T>(response: Response): Promise<T> {
  const body = (await response.json()) as ApiEnvelope<T> | ApiErrorBody
  if (!response.ok) {
    const errorBody = body as ApiErrorBody
    throw new Error(errorBody.message ?? errorBody.errors?.[0]?.message ?? '请求失败')
  }

  return (body as ApiEnvelope<T>).data
}

async function readUnwrappedResponse<T>(response: Response): Promise<T> {
  const body = (await response.json()) as T | ApiErrorBody
  if (!response.ok) {
    const errorBody = body as ApiErrorBody
    throw new Error(errorBody.message ?? errorBody.errors?.[0]?.message ?? '请求失败')
  }

  return body as T
}

export async function getAdminUsers(page: number) {
  const response = await fetch(`/api/admin/users?page=${page}`, {
    headers: {
      Accept: 'application/json',
      ...authorizationHeader(),
    },
  })
  return readResponse<{ data: AdminUser[]; meta: UserPagination }>(response)
}

export async function getAdminFlags() {
  const response = await fetch('/api/admin/flags', {
    headers: {
      Accept: 'application/json',
      ...authorizationHeader(),
    },
  })
  return readResponse<AdminFlag[]>(response)
}

export async function createAdminFlag(data: AdminFlagInput) {
  const response = await fetch('/api/admin/flags', {
    method: 'POST',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      ...authorizationHeader(),
    },
    body: JSON.stringify(data),
  })
  return readResponse<AdminFlag>(response)
}

export async function updateAdminFlag(id: number, data: AdminFlagInput) {
  const response = await fetch(`/api/admin/flags/${id}`, {
    method: 'PUT',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      ...authorizationHeader(),
    },
    body: JSON.stringify(data),
  })
  return readResponse<AdminFlag>(response)
}

export async function deleteAdminFlag(id: number) {
  const response = await fetch(`/api/admin/flags/${id}`, {
    method: 'DELETE',
    headers: {
      Accept: 'application/json',
      ...authorizationHeader(),
    },
  })
  return readUnwrappedResponse<{ message: string }>(response)
}

export async function getAdminFlagGroups() {
  const response = await fetch('/api/admin/flag-groups', {
    headers: {
      Accept: 'application/json',
      ...authorizationHeader(),
    },
  })
  return readResponse<AdminFlagGroup[]>(response)
}

export async function createAdminFlagGroup(data: { code: string; name: string; order: number }) {
  const response = await fetch('/api/admin/flag-groups', {
    method: 'POST',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      ...authorizationHeader(),
    },
    body: JSON.stringify(data),
  })
  return readResponse<AdminFlagGroup>(response)
}

export async function updateAdminFlagGroup(
  id: number,
  data: { code: string; name: string; order: number }
) {
  const response = await fetch(`/api/admin/flag-groups/${id}`, {
    method: 'PUT',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      ...authorizationHeader(),
    },
    body: JSON.stringify(data),
  })
  return readResponse<AdminFlagGroup>(response)
}

export async function deleteAdminFlagGroup(id: number) {
  const response = await fetch(`/api/admin/flag-groups/${id}`, {
    method: 'DELETE',
    headers: {
      Accept: 'application/json',
      ...authorizationHeader(),
    },
  })
  return readUnwrappedResponse<{ message: string }>(response)
}

export async function getRecentVotes(page: number) {
  const response = await fetch(`/api/admin/votes?page=${page}`, {
    headers: {
      Accept: 'application/json',
      ...authorizationHeader(),
    },
  })
  return readResponse<{ votes: RecentVote[]; pagination: UserPagination }>(response)
}

export async function getRecentRatings(page: number) {
  const response = await fetch(`/api/admin/ratings?page=${page}`, {
    headers: {
      Accept: 'application/json',
      ...authorizationHeader(),
    },
  })
  return readResponse<{ ratings: RecentRating[]; pagination: UserPagination }>(response)
}

export async function deleteAdminUser(id: number) {
  const response = await fetch(`/api/admin/users/${id}`, {
    method: 'DELETE',
    headers: {
      Accept: 'application/json',
      ...authorizationHeader(),
    },
  })
  return readUnwrappedResponse<{ message: string }>(response)
}
