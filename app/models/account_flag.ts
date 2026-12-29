import { AccountsFlagSchema } from '#database/schema'
import db from '@adonisjs/lucid/services/db'
import { belongsTo, computed, hasMany } from '@adonisjs/lucid/orm'
import type {
  BelongsTo,
  HasMany,
  HasManyQueryBuilderContract,
} from '@adonisjs/lucid/types/relations'

import AccountFlagVote, { voteWeightForRole } from '#models/account_flag_vote'
import Account from '#models/account'
import Flag from '#models/flag'
import { weightedVoteScoreSql } from '#services/account_flag_score_service'

export type AccountFlagStatus = 'approved' | 'rejected' | null

export const flagApprovalScoreThreshold = 3
export const flagRejectionScoreThreshold = -3

export default class AccountFlag extends AccountsFlagSchema {
  static table = 'accounts_flags'

  declare status: AccountFlagStatus

  @belongsTo(() => Account)
  declare account: BelongsTo<typeof Account>

  @belongsTo(() => Flag)
  declare flag: BelongsTo<typeof Flag>

  @hasMany(() => AccountFlagVote)
  declare votes: HasMany<typeof AccountFlagVote>

  @computed()
  get upScore() {
    return (this.votes ?? []).reduce(
      (total, vote) => (vote.vote > 0 ? total + voteWeightForRole(vote.user.role) : total),
      0
    )
  }

  @computed()
  get downScore() {
    return (this.votes ?? []).reduce(
      (total, vote) => (vote.vote < 0 ? total + voteWeightForRole(vote.user.role) : total),
      0
    )
  }

  @computed()
  get score() {
    return this.upScore - this.downScore
  }
}

export function preloadAccountFlagDetails(
  query: HasManyQueryBuilderContract<typeof AccountFlag, AccountFlag>
) {
  const scoreSql = `(
    SELECT COALESCE(${weightedVoteScoreSql('votes', 'users')}, 0)
    FROM account_flag_votes AS votes
    INNER JOIN users ON users.id = votes.user_id
    WHERE votes.account_flag_id = accounts_flags.id
  )`

  query
    .join('flags', 'flags.id', 'accounts_flags.flag_id')
    .select('accounts_flags.*')
    .preload('flag', (flagQuery) =>
      flagQuery.select('id', 'code', 'name', 'description', 'recommended')
    )
    .preload('votes', (votesQuery) => {
      votesQuery.whereNot('vote', 0).preload('user', (userQuery) => userQuery.select('id', 'role'))
    })
    .orderBy(db.raw(scoreSql), 'desc')
    .orderBy('flags.code', 'asc')
}
