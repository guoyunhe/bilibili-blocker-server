import type Account from '#models/account'
import AccountFlag from '#models/account_flag'
import {
  statusForAccountFlagScore,
  voteWeightSql,
  weightedVoteScoreSql,
} from '#services/account_flag_score_service'
import db from '@adonisjs/lucid/services/db'
import { BaseTransformer } from '@adonisjs/core/transformers'

export default class AccountTransformer extends BaseTransformer<Account> {
  async toObject() {
    const account = this.resource
    const uid = account.uid
    const accountIsPersisted = account.$isPersisted
    const accountFlags = accountIsPersisted
      ? await AccountFlag.query()
          .where('accountId', account.id)
          .select('id', 'flagId')
          .preload('flag', (query) =>
            query.select('id', 'code', 'name', 'description', 'recommended')
          )
      : []
    const accountFlagIds = accountFlags.map(({ id }) => id)
    const voteCounts =
      accountFlagIds.length === 0
        ? []
        : await db
            .from('account_flag_votes as votes')
            .join('users', 'users.id', 'votes.user_id')
            .whereIn('votes.account_flag_id', accountFlagIds)
            .whereNot('votes.vote', 0)
            .select('votes.account_flag_id')
            .select(db.raw('SUM(CASE WHEN votes.vote > 0 THEN 1 ELSE 0 END) as up'))
            .select(db.raw('SUM(CASE WHEN votes.vote < 0 THEN 1 ELSE 0 END) as down'))
            .select(
              db.raw(
                `SUM(CASE WHEN votes.vote > 0 THEN ${voteWeightSql('users')} ELSE 0 END) as up_score`
              )
            )
            .select(
              db.raw(
                `SUM(CASE WHEN votes.vote < 0 THEN ${voteWeightSql('users')} ELSE 0 END) as down_score`
              )
            )
            .select(db.raw(`${weightedVoteScoreSql('votes', 'users')} as score`))
            .groupBy('votes.account_flag_id')

    const countsByAccountFlagId = new Map<
      number,
      { up: number; down: number; upScore: number; downScore: number; score: number }
    >()
    for (const row of voteCounts) {
      countsByAccountFlagId.set(Number(row.account_flag_id), {
        up: Number(row.up),
        down: Number(row.down),
        upScore: Number(row.up_score),
        downScore: Number(row.down_score),
        score: Number(row.score),
      })
    }

    return {
      uid,
      username: account.username ?? null,
      level: account.level ?? null,
      rating: account.rating ?? null,
      ratingCount: account.ratingCount,
      flags: accountFlags.map(({ id, flag }) => {
        const counts = countsByAccountFlagId.get(id) ?? {
          up: 0,
          down: 0,
          upScore: 0,
          downScore: 0,
          score: 0,
        }
        return {
          code: flag.code,
          name: flag.name,
          description: flag.description,
          recommended: flag.recommended,
          status: statusForAccountFlagScore(counts.score),
          upVotes: counts.up,
          downVotes: counts.down,
          upScore: counts.upScore,
          downScore: counts.downScore,
          score: counts.score,
        }
      }),
    }
  }
}
