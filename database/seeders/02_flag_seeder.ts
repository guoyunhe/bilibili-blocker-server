import { BaseSeeder } from '@adonisjs/lucid/seeders'

import Flag from '#models/flag'
import FlagGroup from '#models/flag_group'

const batchSize = 1000
const flagsApiUrl = 'https://bilibili-blocker.guoyunhe.me/api/flags'

type ApiFlagGroup = {
  code: string
  name: string
  order: number
}

type ApiFlag = {
  code: string
  name: string
  description: string
  recommended: boolean
  group: ApiFlagGroup | null
}

async function downloadFlags() {
  const response = await fetch(flagsApiUrl, {
    signal: AbortSignal.timeout(30_000),
  })
  if (!response.ok) {
    throw new Error(`Failed to fetch flags: HTTP ${response.status}`)
  }

  const body = (await response.json()) as { data?: unknown }
  if (!Array.isArray(body.data)) {
    throw new Error('Flags API returned invalid data')
  }

  return body.data as ApiFlag[]
}

export default class FlagSeeder extends BaseSeeder {
  async run() {
    const apiFlags = await downloadFlags()
    const groupByCode = new Map<string, ApiFlagGroup>()
    for (const flag of apiFlags) {
      if (flag.group) groupByCode.set(flag.group.code, flag.group)
    }

    const groupRecords = [...groupByCode.values()].map(({ code, name, order }) => ({
      code,
      name,
      order,
    }))
    if (groupRecords.length > 0) {
      await FlagGroup.updateOrCreateMany('code', groupRecords)
    }

    const groups = await FlagGroup.query().select('id', 'code')
    const groupIdByCode = new Map(groups.map((group) => [group.code, group.id]))
    const flagRecords = apiFlags.map(({ code, name, description, recommended, group }) => {
      const groupId = group ? groupIdByCode.get(group.code) : null
      if (groupId === undefined) {
        throw new Error(`Flag group "${group?.code}" was not created`)
      }
      return { code, name, description, recommended, groupId }
    })

    for (let index = 0; index < flagRecords.length; index += batchSize) {
      await Flag.updateOrCreateMany('code', flagRecords.slice(index, index + batchSize))
    }
  }
}
