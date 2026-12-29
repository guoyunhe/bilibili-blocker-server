import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'

import User from '#models/user'
import { recalculateAccountRating } from '#services/account_rating_service'
import { recalculateAccountFlags } from '#services/account_flag_score_service'
import UserTransformer from '#transformers/user_transformer'

const usersPerPage = 25

export default class AdminUsersController {
  async index({ request, response, serialize }: HttpContext) {
    const page = Number(request.input('page', 1))
    if (!Number.isInteger(page) || page < 1) {
      return response.badRequest({ message: '页码必须为正整数' })
    }

    const paginator = await User.query()
      .withCount('votes', (query) => query.whereNot('vote', 0))
      .withCount('ratings')
      .orderBy('id', 'desc')
      .paginate(page, usersPerPage)

    return serialize({
      data: UserTransformer.transform(paginator.all()).useVariant('toAdmin'),
      meta: paginator.getMeta(),
    })
  }

  async destroy({ auth, params, response }: HttpContext) {
    const user = await User.findOrFail(params.id)
    if (user.id === auth.getUserOrFail().id) {
      return response.badRequest({ message: '不能删除当前登录的管理员账户' })
    }

    await db.transaction(async (trx) => {
      const votedAccountFlags = await trx
        .query()
        .from('account_flag_votes')
        .where('user_id', user.id)
        .whereNot('vote', 0)
        .distinct('account_flag_id')
        .select('account_flag_id')
      const ratedAccounts = await trx
        .query()
        .from('account_ratings')
        .where('user_id', user.id)
        .distinct('account_id')
        .select('account_id')

      await User.query({ client: trx }).where('id', user.id).delete()
      await recalculateAccountFlags(
        votedAccountFlags.map(({ account_flag_id }) => Number(account_flag_id)),
        trx
      )
      for (const { account_id: accountId } of ratedAccounts) {
        await recalculateAccountRating(Number(accountId), trx)
      }
    })

    return response.ok({ message: '用户已删除' })
  }
}
