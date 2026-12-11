import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'account_flag_votes'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.index(['user_id', 'vote'])
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropIndex(['user_id', 'vote'])
    })
  }
}
