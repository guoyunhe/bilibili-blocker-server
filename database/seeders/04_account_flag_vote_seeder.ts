import { BaseSeeder } from '@adonisjs/lucid/seeders'
import db from '@adonisjs/lucid/services/db'

import Account from '#models/account'
import Flag from '#models/flag'
import User from '#models/user'
import { recalculateAccountFlags } from '#services/account_flag_score_service'

const seededVoteDefinitions = [
  { userEmail: 'admin@example.com', flagCode: 'aiduanju', vote: 3 },
  { userEmail: 'user@example.com', flagCode: 'aiduanju', vote: 1 },
  { userEmail: 'admin@example.com', flagCode: 'aipeiyin', vote: -3 },
  { userEmail: 'user@example.com', flagCode: 'aipeiyin', vote: 1 },
  { userEmail: 'admin@example.com', flagCode: 'ganshui', vote: -3 },
  { userEmail: 'user@example.com', flagCode: 'ganshui', vote: -1 },
] as const

export default class AccountFlagVoteSeeder extends BaseSeeder {
  static environment = ['development']

  async run() {
    const [account, admin, user, aiDramaFlag, aiVoiceFlag, slopFlag] = await Promise.all([
      Account.query().orderBy('uid').first(),
      User.findBy('email', 'admin@example.com'),
      User.findBy('email', 'user@example.com'),
      Flag.findBy('code', 'aiduanju'),
      Flag.findBy('code', 'aipeiyin'),
      Flag.findBy('code', 'ganshui'),
    ])

    if (!account) throw new Error('Cannot seed votes: no accounts are available')
    if (!admin) throw new Error('Cannot seed votes: demo admin user is missing')
    if (!user) throw new Error('Cannot seed votes: demo user is missing')
    if (!aiDramaFlag) throw new Error('Cannot seed votes: "aiduanju" flag is missing')
    if (!aiVoiceFlag) throw new Error('Cannot seed votes: "aipeiyin" flag is missing')
    if (!slopFlag) throw new Error('Cannot seed votes: "ganshui" flag is missing')

    const userIdByEmail = new Map([
      [admin.email, admin.id],
      [user.email, user.id],
    ])
    const flagIdByCode = new Map([
      [aiDramaFlag.code, aiDramaFlag.id],
      [aiVoiceFlag.code, aiVoiceFlag.id],
      [slopFlag.code, slopFlag.id],
    ])
    const flagIds = [...flagIdByCode.values()]
    const now = new Date()
    await db
      .table('accounts_flags')
      .insert(
        flagIds.map((flagId) => ({
          account_id: account.id,
          flag_id: flagId,
          status: null,
          created_at: now,
          updated_at: now,
        }))
      )
      .onConflict(['account_id', 'flag_id'])
      .ignore()
    const accountFlags = await db
      .from('accounts_flags')
      .where('account_id', account.id)
      .whereIn('flag_id', flagIds)
      .select('id', 'flag_id')
    const accountFlagIdByFlagId = new Map(accountFlags.map(({ id, flag_id }) => [flag_id, id]))

    const votes = seededVoteDefinitions.map(({ userEmail, flagCode, vote }) => {
      const userId = userIdByEmail.get(userEmail)
      const flagId = flagIdByCode.get(flagCode)
      const accountFlagId = flagId === undefined ? undefined : accountFlagIdByFlagId.get(flagId)
      if (userId === undefined || accountFlagId === undefined) {
        throw new Error(`Cannot seed vote for "${userEmail}" and "${flagCode}"`)
      }

      return {
        user_id: userId,
        account_flag_id: accountFlagId,
        vote,
        created_at: now,
        updated_at: now,
      }
    })

    await db.transaction(async (trx) => {
      await trx
        .insertQuery()
        .table('account_flag_votes')
        .insert(votes)
        .onConflict(['user_id', 'account_flag_id'])
        .merge(['vote', 'updated_at'])
      await recalculateAccountFlags(
        accountFlags.map(({ id }) => Number(id)),
        trx
      )
    })
  }
}
