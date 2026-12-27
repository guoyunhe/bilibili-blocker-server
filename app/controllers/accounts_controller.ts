import type { HttpContext } from '@adonisjs/core/http'

import Account from '#models/account'
import { updateAccountUsername } from '#services/account_username_service'
import AccountTransformer from '#transformers/account_transformer'
import { accountUidParamsMessages, accountUidParamsValidator } from '#validators/account'

export default class AccountsController {
  async show({ params, request, serialize }: HttpContext) {
    const { uid } = await request.validateUsing(accountUidParamsValidator, {
      data: params,
      messagesProvider: accountUidParamsMessages,
    })

    const username = request.input('username')
    if (typeof username === 'string') await updateAccountUsername(uid, username)

    const account =
      (await Account.query().where('uid', uid).withCount('ratings').first()) ?? new Account()
    if (!account.$isPersisted) account.uid = uid

    return serialize(AccountTransformer.transform(account))
  }
}
