import type { HttpContext } from '@adonisjs/core/http'

import Account from '#models/account'
import AccountFlag from '#models/account_flag'
import Flag from '#models/flag'
import AccountFlagVote, { voteValueForDirection } from '#models/account_flag_vote'
import AccountFlagVoteTransformer from '#transformers/account_flag_vote_transformer'
import { accountUidParamsMessages, accountUidParamsValidator } from '#validators/account'
import { accountFlagVoteValidator } from '#validators/account_flag_vote'

const votesPerPage = 25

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

    if (user.role === 'admin') {
      if (accountFlagVote.vote === 0) {
        const remainingAdminVote = await AccountFlagVote.query()
          .where('accountFlagId', accountFlag.id)
          .whereNot('userId', user.id)
          .whereNot('vote', 0)
          .whereHas('user', (userQuery) => userQuery.where('role', 'admin'))
          .orderBy('updatedAt', 'desc')
          .first()

        accountFlag.status =
          remainingAdminVote === null
            ? null
            : remainingAdminVote.vote === 1
              ? 'approved'
              : 'rejected'
      } else {
        accountFlag.status = direction === 'up' ? 'approved' : 'rejected'
      }
      await accountFlag.save()
    }

    return serialize(AccountFlagVoteTransformer.transform(accountFlagVote).useVariant('toVote'))
  }
}
