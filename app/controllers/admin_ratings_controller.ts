import type { HttpContext } from '@adonisjs/core/http'

import AccountRating from '#models/account_rating'
import AccountRatingTransformer from '#transformers/account_rating_transformer'

const recentRatingsPerPage = 25

export default class AdminRatingsController {
  async index({ request, response, serialize }: HttpContext) {
    const page = Number(request.input('page', 1))
    if (!Number.isInteger(page) || page < 1) {
      return response.badRequest({ message: '页码必须为正整数' })
    }

    const paginator = await AccountRating.query()
      .preload('user', (query) => query.select('id', 'name', 'email', 'role'))
      .preload('account', (query) => query.select('id', 'uid', 'username', 'level', 'follower'))
      .orderBy('updatedAt', 'desc')
      .paginate(page, recentRatingsPerPage)

    return serialize({
      ratings: AccountRatingTransformer.transform(paginator.all()).useVariant('toAdmin'),
      pagination: paginator.getMeta(),
    })
  }
}
