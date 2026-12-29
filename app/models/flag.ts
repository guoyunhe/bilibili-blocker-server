import { FlagSchema } from '#database/schema'
import { belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'

import AccountFlag from '#models/account_flag'
import AccountFlagVote from '#models/account_flag_vote'
import FlagGroup from '#models/flag_group'

export default class Flag extends FlagSchema {
  @hasMany(() => AccountFlag)
  declare accountFlags: HasMany<typeof AccountFlag>

  @hasMany(() => AccountFlagVote)
  declare votes: HasMany<typeof AccountFlagVote>

  @belongsTo(() => FlagGroup, { foreignKey: 'groupId' })
  declare group: BelongsTo<typeof FlagGroup>
}
