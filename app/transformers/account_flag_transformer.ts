import type AccountFlag from '#models/account_flag'
import { voteWeightForRole } from '#models/account_flag_vote'
import { statusForAccountFlagScore } from '#services/account_flag_score_service'
import { BaseTransformer } from '@adonisjs/core/transformers'

export default class AccountFlagTransformer extends BaseTransformer<AccountFlag> {
  toObject() {
    let upVotes = 0
    let downVotes = 0
    let upScore = 0
    let downScore = 0

    for (const vote of this.resource.votes ?? []) {
      const weight = voteWeightForRole(vote.user.role)
      if (vote.vote > 0) {
        upVotes += 1
        upScore += weight
      } else if (vote.vote < 0) {
        downVotes += 1
        downScore += weight
      }
    }

    const score = upScore - downScore
    return {
      code: this.resource.flag.code,
      name: this.resource.flag.name,
      description: this.resource.flag.description,
      recommended: this.resource.flag.recommended,
      status: statusForAccountFlagScore(score),
      upVotes,
      downVotes,
      upScore,
      downScore,
      score,
    }
  }
}
