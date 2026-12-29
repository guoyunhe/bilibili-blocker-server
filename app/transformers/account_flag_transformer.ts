import type AccountFlag from '#models/account_flag'
import FlagTransformer from '#transformers/flag_transformer'
import { BaseTransformer } from '@adonisjs/core/transformers'

export default class AccountFlagTransformer extends BaseTransformer<AccountFlag> {
  toObject() {
    return {
      // TODO: remove legacy flat flag fields once clients migrate to the `flag` property
      ...this.pick(this.resource.flag, ['code', 'name', 'description', 'recommended']),
      ...this.pick(this.resource, ['id', 'status', 'upScore', 'downScore', 'score']),
      flag: FlagTransformer.transform(this.resource.flag),
    }
  }
}
