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

  toAdmin() {
    return {
      id: this.resource.id,
      userId: this.resource.user.id,
      userName: this.resource.user.name,
      userEmail: this.resource.user.email,
      uid: this.resource.account.uid,
      username: this.resource.account.username ?? null,
      level: this.resource.account.level ?? null,
      follower: this.resource.account.follower ?? null,
      rating: this.resource.rating,
      createdAt: this.resource.createdAt.toISO(),
      updatedAt: this.resource.updatedAt.toISO(),
    }
  }
}
