import logger from '@adonisjs/core/services/logger'
import { Job } from '@adonisjs/queue'
import type { JobOptions } from '@adonisjs/queue/types'

import Account from '#models/account'
import { syncAccountProfile } from '#services/account_profile_service'

type SyncAccountProfilePayload = Record<string, never>

const batchSize = 100
const concurrency = 3

async function runWithConcurrency<T>(items: T[], limit: number, task: (item: T) => Promise<void>) {
  let index = 0
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (index < items.length) {
      const item = items[index]
      index += 1
      await task(item)
    }
  })
  await Promise.all(workers)
}

export default class SyncAccountProfile extends Job<SyncAccountProfilePayload> {
  static options: JobOptions = {
    queue: 'default',
    maxRetries: 3,
    timeout: '10m',
  }

  async execute() {
    const accounts = await Account.query()
      .where((query) => {
        query.whereNull('username').orWhereNull('level')
      })
      .orderBy('updatedAt', 'desc')
      .limit(batchSize)

    if (accounts.length === 0) return

    let succeeded = 0
    let failed = 0
    await runWithConcurrency(accounts, concurrency, async (account) => {
      try {
        await syncAccountProfile(account.uid)
        succeeded += 1
      } catch (reason) {
        failed += 1
        const error = reason instanceof Error ? reason : new Error(String(reason))
        logger.error({ err: error, uid: account.uid }, 'Syncing account profile failed')
      }
    })

    logger.info(`Synced ${succeeded} account profiles, ${failed} failed`)
  }

  async failed(error: Error) {
    logger.error({ err: error }, 'Syncing account profiles failed')
  }
}
