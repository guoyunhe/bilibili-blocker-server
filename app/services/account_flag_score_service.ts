import db from '@adonisjs/lucid/services/db'

import {
  flagApprovalScoreThreshold,
  flagRejectionScoreThreshold,
  type AccountFlagStatus,
} from '#models/account_flag'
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

export async function getAccountFlagScore(accountFlagId: number): Promise<number> {
  const [row] = await db
    .from('account_flag_votes as votes')
    .join('users', 'users.id', 'votes.user_id')
    .where('votes.account_flag_id', accountFlagId)
    .select(db.raw(`${weightedVoteScoreSql('votes', 'users')} as score`))

  return Number(row?.score ?? 0)
}

export function statusForAccountFlagScore(score: number): AccountFlagStatus {
  if (score >= flagApprovalScoreThreshold) return 'approved'
  if (score <= flagRejectionScoreThreshold) return 'rejected'
  return null
}

export async function resolveAccountFlagStatus(accountFlagId: number): Promise<AccountFlagStatus> {
  return statusForAccountFlagScore(await getAccountFlagScore(accountFlagId))
}
