import type { HttpContext } from '@adonisjs/core/http'

import Account from '#models/account'
import { preloadAccountFlagDetails } from '#models/account_flag'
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
    })

    const account =
      (await Account.query()
        .where('uid', uid)
        .withCount('ratings')
        .preload('accountFlags', preloadAccountFlagDetails)
        .first()) ?? new Account()
    if (!account.$isPersisted) account.uid = uid

    return serialize(AccountTransformer.transform(account))
  }
}
