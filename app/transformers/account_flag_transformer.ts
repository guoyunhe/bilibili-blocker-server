import type AccountFlag from '#models/account_flag'
import FlagTransformer from '#transformers/flag_transformer'
import { BaseTransformer } from '@adonisjs/core/transformers'

export default class AccountFlagTransformer extends BaseTransformer<AccountFlag> {
  toObject() {
    const flag = this.resource.flag
    const group = flag.group
    return {
      // TODO: remove legacy flat flag fields once clients migrate to the `flag` property
      ...this.pick(flag, ['code', 'name', 'description', 'recommended']),
      group: group
        ? { id: group.id, code: group.code, name: group.name, order: group.order }
        : null,
      ...this.pick(this.resource, ['id', 'status', 'upScore', 'downScore', 'score']),
      flag: FlagTransformer.transform(flag),
    }
  }
}
