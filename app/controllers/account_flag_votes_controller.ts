import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'

import Account from '#models/account'
import AccountFlag, {
  type AccountFlagStatus,
  flagApprovalScoreThreshold,
} from '#models/account_flag'
import Flag from '#models/flag'
import AccountFlagVote, { voteValueForDirection } from '#models/account_flag_vote'
import AccountFlagVoteTransformer from '#transformers/account_flag_vote_transformer'
import { accountUidParamsMessages, accountUidParamsValidator } from '#validators/account'
import { accountFlagVoteValidator } from '#validators/account_flag_vote'

const votesPerPage = 25

async function resolveAccountFlagStatus(accountFlagId: number): Promise<AccountFlagStatus> {
  const latestAdminVote = await AccountFlagVote.query()
    .where('accountFlagId', accountFlagId)
    .whereNot('vote', 0)
    .whereHas('user', (userQuery) => userQuery.where('role', 'admin'))
    .orderBy('updatedAt', 'desc')
    .orderBy('id', 'desc')
    .first()
  if (latestAdminVote) return latestAdminVote.vote === 1 ? 'approved' : 'rejected'

  const [row] = await db
    .from('account_flag_votes')
    .where('account_flag_id', accountFlagId)
    .sum('vote as score')
  const score = Number(row?.score ?? 0)
  return score >= flagApprovalScoreThreshold ? 'approved' : null
}

export default class AccountFlagVotesController {
  async index({ params, request, response, serialize }: HttpContext) {
    const { uid } = await request.validateUsing(accountUidParamsValidator, {
      data: params,
      messagesProvider: accountUidParamsMessages,
    })
    const page = Number(request.input('page', 1))
    if (!Number.isInteger(page) || page < 1) {
      return response.badRequest({ message: '页码必须为正整数' })
    }

    const account = await Account.findBy('uid', uid)
    if (!account) {
      return serialize({
        votes: [],
        pagination: { total: 0, perPage: votesPerPage, currentPage: 1, lastPage: 1 },
      })
    }

    const paginator = await AccountFlagVote.query()
      .whereHas('accountFlag', (query) => query.where('accountId', account.id))
      .whereNot('vote', 0)
      .preload('user', (query) => query.select('id', 'name'))
      .preload('accountFlag', (query) => {
        query.preload('flag', (flagQuery) => flagQuery.select('id', 'code', 'name'))
      })
      .orderBy('updatedAt', 'desc')
      .paginate(page, votesPerPage)

    return serialize({
      votes: AccountFlagVoteTransformer.transform(paginator.all()).useVariant('toAccountHistory'),
      pagination: paginator.getMeta(),
    })
  }

  async show({ auth, params, request, serialize }: HttpContext) {
    const { uid } = await request.validateUsing(accountUidParamsValidator, {
      data: params,
      messagesProvider: accountUidParamsMessages,
    })
    const { code } = params
    const user = auth.getUserOrFail()
    const flag = await Flag.findByOrFail('code', code)
    const account = await Account.findBy('uid', uid)
    if (!account) return serialize({ vote: null })

    const accountFlag = await AccountFlag.query()
      .where('accountId', account.id)
      .where('flagId', flag.id)
      .first()
    if (!accountFlag) return serialize({ vote: null })

    const vote = await AccountFlagVote.query()
      .where('userId', user.id)
      .where('accountFlagId', accountFlag.id)
      .first()
    if (!vote) return serialize({ vote: null })

    return serialize(AccountFlagVoteTransformer.transform(vote).useVariant('toVote'))
  }

  async store({ auth, params, request, serialize }: HttpContext) {
    const { uid } = await request.validateUsing(accountUidParamsValidator, {
      data: params,
      messagesProvider: accountUidParamsMessages,
    })
    const { code } = params

    const { direction } = await request.validateUsing(accountFlagVoteValidator)
    const user = auth.getUserOrFail()
    const flag = await Flag.findByOrFail('code', code)
    const account = await Account.firstOrCreate({ uid })

    // find or create the account flag record
    const accountFlag = await AccountFlag.firstOrCreate({ accountId: account.id, flagId: flag.id })

    // create or update vote
    const vote = voteValueForDirection(direction)
    const accountFlagVote = await AccountFlagVote.firstOrNew({
      userId: user.id,
      accountFlagId: accountFlag.id,
    })
    accountFlagVote.vote = accountFlagVote.vote === vote ? 0 : vote
    await accountFlagVote.save()

    accountFlag.status = await resolveAccountFlagStatus(accountFlag.id)
    await accountFlag.save()

    return serialize(AccountFlagVoteTransformer.transform(accountFlagVote).useVariant('toVote'))
  }
}
