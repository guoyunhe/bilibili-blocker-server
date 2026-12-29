import type Account from '#models/account'
import AccountFlagTransformer from '#transformers/account_flag_transformer'
import { BaseTransformer } from '@adonisjs/core/transformers'

export default class AccountTransformer extends BaseTransformer<Account> {
  toObject() {
    const account = this.resource
    return {
      uid: account.uid,
      username: account.username ?? null,
      level: account.level ?? null,
      follower: account.follower ?? null,
      rating: account.rating ?? null,
      ratingCount: account.ratingCount,
      flags: AccountFlagTransformer.transform(account.accountFlags ?? []),
    }
  }
}
