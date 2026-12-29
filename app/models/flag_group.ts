import { FlagGroupSchema } from '#database/schema'
import { hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'

import Flag from '#models/flag'

export default class FlagGroup extends FlagGroupSchema {
  @hasMany(() => Flag)
  declare flags: HasMany<typeof Flag>
}
