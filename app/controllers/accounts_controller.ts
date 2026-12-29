import type { HttpContext } from '@adonisjs/core/http'

import Account from '#models/account'
import { updateAccountProfile } from '#services/account_profile_service'
import AccountTransformer from '#transformers/account_transformer'
import { accountUidParamsMessages, accountUidParamsValidator } from '#validators/account'

export default class AccountsController {
  async show({ params, request, serialize }: HttpContext) {
    const { uid } = await request.validateUsing(accountUidParamsValidator, {
      data: params,
      messagesProvider: accountUidParamsMessages,
    })

    const username = request.input('username')
    await updateAccountProfile(uid, {
      username: typeof username === 'string' ? username : undefined,
      level: request.input('level'),
      follower: request.input('follower'),
    })

    const account =
      (await Account.query()
        .where('uid', uid)
        .withCount('ratings')
        .preload('accountFlags', (query) => {
          query
            .join('flags', 'flags.id', 'accounts_flags.flag_id')
            .select('accounts_flags.*')
            .preload('flag', (flagQuery) =>
              flagQuery
                .select('id', 'code', 'name', 'description', 'group_id', 'recommended')
                .preload('group')
            )
            .orderBy('accounts_flags.score', 'desc')
            .orderBy('flags.code', 'asc')
        })
        .first()) ?? new Account()
    if (!account.$isPersisted) account.uid = uid

    return serialize(AccountTransformer.transform(account))
  }
}
