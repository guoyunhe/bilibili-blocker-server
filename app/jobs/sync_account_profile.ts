import { setTimeout as sleep } from 'node:timers/promises'
import logger from '@adonisjs/core/services/logger'
import { Job } from '@adonisjs/queue'
import type { JobOptions } from '@adonisjs/queue/types'

import Account from '#models/account'
import { syncAccountProfile } from '#services/account_profile_service'

type SyncAccountProfilePayload = Record<string, never>

const batchSize = 100
const requestIntervalMs = 1_000

export default class SyncAccountProfile extends Job<SyncAccountProfilePayload> {
  static options: JobOptions = {
    queue: 'default',
    maxRetries: 3,
    timeout: '10m',
  }

  async execute() {
    const accounts = await Account.query().whereNull('follower').limit(batchSize)

    if (accounts.length === 0) return

    let succeeded = 0
    let failed = 0
    for (const [index, account] of accounts.entries()) {
      if (index > 0) await sleep(requestIntervalMs)
      try {
        await syncAccountProfile(account.uid)
        succeeded += 1
      } catch (reason) {
        failed += 1
        const error = reason instanceof Error ? reason : new Error(String(reason))
        logger.error({ err: error, uid: account.uid }, 'Syncing account profile failed')
      }
    }

    logger.info(`Synced ${succeeded} account profiles, ${failed} failed`)
  }

  async failed(error: Error) {
    logger.error({ err: error }, 'Syncing account profiles failed')
  }
}
