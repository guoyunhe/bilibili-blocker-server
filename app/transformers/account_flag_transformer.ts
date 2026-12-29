import type AccountFlag from '#models/account_flag'
import { voteWeightForRole } from '#models/account_flag_vote'
import { statusForAccountFlagScore } from '#services/account_flag_score_service'
import FlagTransformer from '#transformers/flag_transformer'
import { BaseTransformer } from '@adonisjs/core/transformers'

export default class AccountFlagTransformer extends BaseTransformer<AccountFlag> {
  toObject() {
    let upScore = 0
    let downScore = 0

    for (const vote of this.resource.votes ?? []) {
      const weight = voteWeightForRole(vote.user.role)
      if (vote.vote > 0) {
        upScore += weight
      } else if (vote.vote < 0) {
        downScore += weight
      }
    }

    const score = upScore - downScore
    return {
      // TODO: remove legacy flat flag fields once clients migrate to the `flag` property
      ...this.pick(this.resource.flag, ['code', 'name', 'description', 'recommended']),
      flag: FlagTransformer.transform(this.resource.flag),
      // Used by the browser extension and account page to display/filter approval state.
      status: statusForAccountFlagScore(score),
      // Used by the account page vote card to display weighted vote scores.
      upScore,
      downScore,
      // Used by the browser extension and account page to display the net flag score.
      score,
    }
  }
}
