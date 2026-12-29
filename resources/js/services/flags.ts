export type FlagGroup = {
  id: number
  code: string
  name: string
  order: number
}

export type PublicFlag = {
  id: number
  code: string
  name: string
  description: string
  group: FlagGroup | null
  recommended: boolean
  uidCount: number
}

export function sortFlagsByCode(flags: PublicFlag[]): PublicFlag[] {
  return [...flags].sort((left, right) => left.code.localeCompare(right.code))
}

type ApiEnvelope<T> = {
  data: T
}

type ApiErrorBody = {
  message?: string
  errors?: Array<{ message?: string }>
}

export async function getFlags(): Promise<PublicFlag[]> {
  const response = await fetch('/api/flags', {
    headers: { Accept: 'application/json' },
  })
  const body = (await response.json()) as ApiEnvelope<PublicFlag[]> | ApiErrorBody

  if (!response.ok) {
    const errorBody = body as ApiErrorBody
    throw new Error(errorBody.message ?? errorBody.errors?.[0]?.message ?? '获取规则标记失败')
  }

  if (!('data' in body) || !Array.isArray(body.data)) {
    throw new Error('规则标记接口返回了无效数据')
  }

  return body.data
}
