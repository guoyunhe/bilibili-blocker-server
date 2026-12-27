import { AccountFlagVoteSchema } from '#database/schema'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

import AccountFlag from '#models/account_flag'
import User from '#models/user'

export type VoteDirection = 'up' | 'down'
export type VoteValue = number

export const adminVoteWeight = 3
export const userVoteWeight = 1

export function voteWeightForRole(role: string): number {
  return role === 'admin' ? adminVoteWeight : userVoteWeight
}

export function voteValueForDirection(
  direction: VoteDirection,
  weight: number = userVoteWeight
): VoteValue {
  return (direction === 'up' ? 1 : -1) * weight
}

export function voteDirectionForValue(value: number | null | undefined): VoteDirection | null {
  if (!value) return null
  return value > 0 ? 'up' : 'down'
}

export default class AccountFlagVote extends AccountFlagVoteSchema {
  static table = 'account_flag_votes'

  declare vote: VoteValue

  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>

  @belongsTo(() => AccountFlag)
  declare accountFlag: BelongsTo<typeof AccountFlag>
}
