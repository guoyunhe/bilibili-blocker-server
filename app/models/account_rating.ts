import { AccountRatingSchema } from '#database/schema'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

import Account from '#models/account'
import User from '#models/user'

export default class AccountRating extends AccountRatingSchema {
  static table = 'account_ratings'

  declare rating: number

  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>

  @belongsTo(() => Account)
  declare account: BelongsTo<typeof Account>
}
