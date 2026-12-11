import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'

import { getExtensionStoreStats } from '#services/extension_store_stats_service'

const leaderboardLimit = 10

export default class StatsController {
  async extensions({ serialize }: HttpContext) {
    return serialize(await getExtensionStoreStats())
  }

  async leaderboard({ serialize }: HttpContext) {
    const rows = await db
      .from('account_flag_votes as votes')
      .join('users', 'users.id', 'votes.user_id')
      .whereNot('votes.vote', 0)
      .select('users.id', 'users.name')
      .count('* as voteCount')
      .groupBy('users.id', 'users.name')
      .orderBy('voteCount', 'desc')
      .orderBy('users.id', 'asc')
      .limit(leaderboardLimit)

    return serialize({
      users: rows.map((row) => ({
        id: Number(row.id),
        name: row.name,
        voteCount: Number(row.voteCount),
      })),
    })
  }

  async contributors({ serialize }: HttpContext) {
    const [{ count }] = await db
      .from('account_flag_votes')
      .whereNot('vote', 0)
      .countDistinct('user_id as count')

    return serialize({ count: Number(count) })
  }

  async markedAccounts({ serialize }: HttpContext) {
    const [{ count }] = await db.from('accounts_flags').countDistinct('account_id as count')

    return serialize({ count: Number(count) })
  }

  async votes({ serialize }: HttpContext) {
    const [{ count }] = await db.from('account_flag_votes').whereNot('vote', 0).count('* as count')

    return serialize({ count: Number(count) })
  }
}
