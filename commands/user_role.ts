import { args, BaseCommand } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'
import db from '@adonisjs/lucid/services/db'
import chalk from 'chalk'

import User from '#models/user'
import { recalculateAccountFlags } from '#services/account_flag_score_service'

export default class UserRole extends BaseCommand {
  static commandName = 'user:role'
  static description = 'Change user role'

  static options: CommandOptions = {
    startApp: true,
  }

  @args.string({ description: 'User email' })
  declare email: string

  @args.string({ description: 'User role' })
  declare role: string

  async run() {
    const user = await User.findByOrFail('email', this.email)
    if (user.role !== this.role) {
      const oldRole = user.role
      await db.transaction(async (trx) => {
        const votedAccountFlags = await trx
          .query()
          .from('account_flag_votes')
          .where('user_id', user.id)
          .whereNot('vote', 0)
          .distinct('account_flag_id')
          .select('account_flag_id')

        user.useTransaction(trx)
        user.role = this.role
        await user.save()
        await recalculateAccountFlags(
          votedAccountFlags.map(({ account_flag_id }) => Number(account_flag_id)),
          trx
        )
      })
      this.logger.info(
        `changed role of user ${chalk.cyan(this.email)} from ${chalk.strikethrough(chalk.red(oldRole))} to ${chalk.green(this.role)}`
      )
    } else {
      this.logger.info(`user ${chalk.cyan(this.email)} already has role ${chalk.green(this.role)}`)
    }
  }
}
