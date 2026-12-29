import type FlagGroup from '#models/flag_group'
import { BaseTransformer } from '@adonisjs/core/transformers'

export default class FlagGroupTransformer extends BaseTransformer<FlagGroup> {
  toObject() {
    return this.pick(this.resource, ['id', 'code', 'name', 'order'])
  }
}
