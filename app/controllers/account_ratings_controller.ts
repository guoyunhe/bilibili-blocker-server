import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'

import Account from '#models/account'
import { preloadAccountFlagDetails } from '#models/account_flag'
import AccountRating, { recalculateAccountRating } from '#models/account_rating'
import AccountRatingTransformer from '#transformers/account_rating_transformer'
import AccountTransformer from '#transformers/account_transformer'
import { accountUidParamsMessages, accountUidParamsValidator } from '#validators/account'
import { accountRatingValidator } from '#validators/account_rating'

const ratingsPerPage = 25

export default class AccountRatingsController {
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
        ratings: [],
        pagination: { total: 0, perPage: ratingsPerPage, currentPage: 1, lastPage: 1 },
      })
    }

    const paginator = await AccountRating.query()
      .where('accountId', account.id)
      .preload('user', (query) => query.select('id', 'name'))
      .orderBy('updatedAt', 'desc')
      .paginate(page, ratingsPerPage)

    return serialize({
      ratings: AccountRatingTransformer.transform(paginator.all()).useVariant('toAccountHistory'),
      pagination: paginator.getMeta(),
    })
  }

  async show({ auth, params, request, serialize }: HttpContext) {
    const { uid } = await request.validateUsing(accountUidParamsValidator, {
      data: params,
      messagesProvider: accountUidParamsMessages,
    })
    const user = auth.getUserOrFail()
    const account = await Account.findBy('uid', uid)
    const rating = account
      ? await AccountRating.query().where('accountId', account.id).where('userId', user.id).first()
      : null

    return serialize({ rating: rating?.rating ?? null })
  }

  async store({ auth, params, request, serialize }: HttpContext) {
    const { uid } = await request.validateUsing(accountUidParamsValidator, {
      data: params,
      messagesProvider: accountUidParamsMessages,
    })

    const { rating } = await request.validateUsing(accountRatingValidator)
    const user = auth.getUserOrFail()
    const account = await Account.firstOrCreate({ uid })

    await db.transaction(async (trx) => {
      const accountRating = await AccountRating.firstOrNew(
        { accountId: account.id, userId: user.id },
        undefined,
        { client: trx }
      )
      accountRating.rating = rating
      await accountRating.save()
      await recalculateAccountRating(account.id, trx)
    })

    const accountWithRatingCount = await Account.query()
      .where('id', account.id)
      .withCount('ratings')
      .preload('accountFlags', preloadAccountFlagDetails)
      .firstOrFail()

    return serialize(AccountTransformer.transform(accountWithRatingCount))
  }

  async destroy({ auth, params, request, serialize }: HttpContext) {
    const { uid } = await request.validateUsing(accountUidParamsValidator, {
      data: params,
      messagesProvider: accountUidParamsMessages,
    })

    const user = auth.getUserOrFail()
    const account = await Account.findBy('uid', uid)

    if (account) {
      await db.transaction(async (trx) => {
        await AccountRating.query({ client: trx })
          .where('accountId', account.id)
          .where('userId', user.id)
          .delete()
        await recalculateAccountRating(account.id, trx)
      })
    }

    const accountForTransform = account
      ? await Account.query()
          .where('id', account.id)
          .withCount('ratings')
          .preload('accountFlags', preloadAccountFlagDetails)
          .firstOrFail()
      : new Account()
    if (!accountForTransform.$isPersisted) accountForTransform.uid = uid

    return serialize(AccountTransformer.transform(accountForTransform))
  }
}
