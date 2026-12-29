import type AccountFlagVote from '#models/account_flag_vote'
import {
  voteDirectionForValue,
  voteValueForDirection,
  voteWeightForRole,
} from '#models/account_flag_vote'
import { BaseTransformer } from '@adonisjs/core/transformers'

export default class AccountFlagVoteTransformer extends BaseTransformer<AccountFlagVote> {
  private voteScore() {
    const direction = voteDirectionForValue(this.resource.vote)
    if (!direction) return 0
    return voteValueForDirection(direction, voteWeightForRole(this.resource.user.role))
  }

  toVote() {
    return {
      vote: voteDirectionForValue(this.resource.vote),
    }
  }

  toObject() {
    return this.toAdmin()
  }

  toAdmin() {
    return {
      id: this.resource.id,
      userId: this.resource.user.id,
      userName: this.resource.user.name,
      userEmail: this.resource.user.email,
      uid: this.resource.accountFlag.account.uid,
      username: this.resource.accountFlag.account.username ?? null,
      level: this.resource.accountFlag.account.level ?? null,
      follower: this.resource.accountFlag.account.follower ?? null,
      flagCode: this.resource.accountFlag.flag.code,
      flagName: this.resource.accountFlag.flag.name,
      vote: this.voteScore(),
      createdAt: this.resource.createdAt.toISO(),
      updatedAt: this.resource.updatedAt.toISO(),
    }
  }

  toPublic() {
    return {
      id: this.resource.id,
      uid: this.resource.accountFlag.account.uid,
      username: this.resource.accountFlag.account.username ?? null,
      level: this.resource.accountFlag.account.level ?? null,
      follower: this.resource.accountFlag.account.follower ?? null,
      flagCode: this.resource.accountFlag.flag.code,
      flagName: this.resource.accountFlag.flag.name,
      vote: this.voteScore(),
      updatedAt: this.resource.updatedAt.toISO(),
    }
  }

  toAccountHistory() {
    return {
      id: this.resource.id,
      userId: this.resource.user.id,
      userName: this.resource.user.name,
      flagCode: this.resource.accountFlag.flag.code,
      flagName: this.resource.accountFlag.flag.name,
      vote: this.voteScore(),
      updatedAt: this.resource.updatedAt.toISO(),
    }
  }
}
