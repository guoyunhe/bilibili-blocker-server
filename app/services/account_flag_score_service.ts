import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'

import { flagApprovalScoreThreshold, flagRejectionScoreThreshold } from '#models/account_flag'
import { adminVoteWeight, userVoteWeight } from '#models/account_flag_vote'

export function voteWeightSql(usersTable = 'users'): string {
  return `CASE WHEN ${usersTable}.role = 'admin' THEN ${adminVoteWeight} ELSE ${userVoteWeight} END`
}

export function weightedVoteScoreSql(
  votesTable = 'account_flag_votes',
  usersTable = 'users'
): string {
  return `SUM(SIGN(${votesTable}.vote) * ${voteWeightSql(usersTable)})`
}

type ScoreClient = Pick<TransactionClientContract, 'rawQuery'>

export async function recalculateAccountFlags(
  accountFlagIds: number[],
  client: ScoreClient = db
): Promise<void> {
  const ids = [...new Set(accountFlagIds)]
  if (ids.length === 0) return

  const placeholders = ids.map(() => '?').join(', ')
  const sql = `
    UPDATE accounts_flags
    LEFT JOIN (
      SELECT
        votes.account_flag_id AS account_flag_id,
        SUM(CASE WHEN votes.vote > 0 THEN ${voteWeightSql('users')} ELSE 0 END) AS up_score,
        SUM(CASE WHEN votes.vote < 0 THEN ${voteWeightSql('users')} ELSE 0 END) AS down_score,
        ${weightedVoteScoreSql('votes', 'users')} AS score
      FROM account_flag_votes AS votes
      INNER JOIN users ON users.id = votes.user_id
      WHERE votes.account_flag_id IN (${placeholders}) AND votes.vote <> 0
      GROUP BY votes.account_flag_id
    ) AS vote_scores ON vote_scores.account_flag_id = accounts_flags.id
    SET
      accounts_flags.up_score = COALESCE(vote_scores.up_score, 0),
      accounts_flags.down_score = COALESCE(vote_scores.down_score, 0),
      accounts_flags.score = COALESCE(vote_scores.score, 0),
      accounts_flags.status = CASE
        WHEN COALESCE(vote_scores.score, 0) >= ? THEN 'approved'
        WHEN COALESCE(vote_scores.score, 0) <= ? THEN 'rejected'
        ELSE NULL
      END,
      accounts_flags.updated_at = ?
    WHERE accounts_flags.id IN (${placeholders})
  `
  const bindings = [
    ...ids,
    flagApprovalScoreThreshold,
    flagRejectionScoreThreshold,
    new Date(),
    ...ids,
  ]

  await client.rawQuery(sql, bindings)
}

export async function recalculateAccountFlag(
  accountFlagId: number,
  client: ScoreClient = db
): Promise<void> {
  await recalculateAccountFlags([accountFlagId], client)
}
