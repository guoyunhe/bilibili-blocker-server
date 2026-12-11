import type AccountRating from '#models/account_rating'
import { BaseTransformer } from '@adonisjs/core/transformers'

export default class AccountRatingTransformer extends BaseTransformer<AccountRating> {
  toObject() {
    return this.toAccountHistory()
  }

  toAccountHistory() {
    return {
      id: this.resource.id,
      userId: this.resource.user.id,
      userName: this.resource.user.name,
      rating: this.resource.rating,
      updatedAt: this.resource.updatedAt.toISO(),
    }
  }
}
