import { BaseCommand } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'
import db from '@adonisjs/lucid/services/db'

import AccountFlag from '#models/account_flag'
import { adminVoteWeight, voteValueForDirection } from '#models/account_flag_vote'
import User from '#models/user'
import { recalculateAccountFlags } from '#services/account_flag_score_service'

const batchSize = 500

export default class VoteBackfillApproved extends BaseCommand {
  static commandName = 'vote:backfill-approved'
  static description = 'Create admin votes for approved account flags without votes'

  static options: CommandOptions = {
    startApp: true,
  }

  async run() {
    const admin = await User.query().where('role', 'admin').orderBy('id', 'asc').first()
    if (!admin) throw new Error('Cannot backfill admin votes: no admin user found')

    const accountFlags = await AccountFlag.query()
      .where('status', 'approved')
      .whereDoesntHave('votes', (query) => query.whereNot('vote', 0))
      .select('id')

    const now = new Date()
    const vote = voteValueForDirection('up', adminVoteWeight)
    for (let index = 0; index < accountFlags.length; index += batchSize) {
      const batch = accountFlags.slice(index, index + batchSize)
      const rows = batch.map(({ id }) => ({
        user_id: admin.id,
        account_flag_id: id,
        vote,
        created_at: now,
        updated_at: now,
      }))
      await db.transaction(async (trx) => {
        await trx
          .insertQuery()
          .table('account_flag_votes')
          .insert(rows)
          .onConflict(['user_id', 'account_flag_id'])
          .merge(['vote', 'updated_at'])
        await recalculateAccountFlags(
          batch.map(({ id }) => id),
          trx
        )
      })
    }

    this.logger.info(
      `Created admin votes for ${accountFlags.length} approved account flags without votes`
    )
  }
}
